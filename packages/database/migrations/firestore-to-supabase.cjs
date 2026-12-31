/**
 * Idempotent Firebase Auth + Cloud Firestore -> Supabase Postgres + Auth migration script.
 *
 * Dry run (no writes):
 *   node migrations/firestore-to-supabase.cjs --dry-run
 *
 * Live migration (requires server-only keys, NEVER commit secrets):
 *   FIREBASE_SERVICE_ACCOUNT='...' SUPABASE_URL='https://xgloqphymcxpqilvflat.supabase.co' \
 *   SUPABASE_SECRET_KEY='sb_secret_...' node migrations/firestore-to-supabase.cjs --apply
 */
const { readFileSync } = require("node:fs");
const { resolve } = require("node:path");

function resolveSupabaseSdk() {
  try {
    return require("@supabase/supabase-js");
  } catch {
    return require(resolve(__dirname, "..", "..", "..", "apps", "web", "node_modules", "@supabase", "supabase-js"));
  }
}

function resolveFirebaseAdmin() {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_PATH) {
    const raw = readFileSync(process.env.FIREBASE_SERVICE_ACCOUNT_PATH, "utf8");
    return JSON.parse(raw);
  }
  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    return JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
  }
  return null;
}

function requireFirebaseAdminPkg() {
  try {
    return {
      ...require("firebase-admin/app"),
      getAuth: require("firebase-admin/auth").getAuth,
      getFirestore: require("firebase-admin/firestore").getFirestore,
    };
  } catch {
    try {
      const base = resolve(__dirname, "..", "..", "..", "node_modules", "firebase-admin");
      return {
        ...require(resolve(base, "app")),
        getAuth: require(resolve(base, "auth")).getAuth,
        getFirestore: require(resolve(base, "firestore")).getFirestore,
      };
    } catch {
      return null;
    }
  }
}

function isoOrNull(val) {
  if (!val) return null;
  if (typeof val === "string") return val;
  if (typeof val.toDate === "function") return val.toDate().toISOString();
  return null;
}

async function main() {
  const apply = process.argv.includes("--apply");
  const dryRun = !apply || process.argv.includes("--dry-run");

  const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseSecret = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  const serviceAccount = resolveFirebaseAdmin();

  if (dryRun) {
    console.log(
      JSON.stringify(
        {
          mode: "dry-run",
          supabaseConfigured: Boolean(supabaseUrl && supabaseSecret),
          firebaseServiceAccountPresent: Boolean(serviceAccount),
          steps: [
            "1. Export Firebase Auth users & map UID -> Supabase Auth UUID (preserving app_metadata.admin)",
            "2. Upsert categories & services into public.categories / public.services",
            "3. Upsert users into public.profiles (remapping id via UID map)",
            "4. Upsert workers into public.workers (remapping id via UID map)",
            "5. Upsert bookings & booking_idempotency (remapping user_id & worker_id)",
            "6. Upsert settings/platform & settings/pricing into public.platform_settings",
            "7. Upsert dead_letter_queue entries",
          ],
        },
        null,
        2
      )
    );
    return;
  }

  if (!supabaseUrl || !supabaseSecret) {
    throw new Error("SUPABASE_URL and SUPABASE_SECRET_KEY (or SUPABASE_SERVICE_ROLE_KEY) are required.");
  }
  if (!serviceAccount) {
    throw new Error("FIREBASE_SERVICE_ACCOUNT or FIREBASE_SERVICE_ACCOUNT_PATH is required for --apply.");
  }

  const firebaseAdmin = requireFirebaseAdminPkg();
  if (!firebaseAdmin) {
    throw new Error("firebase-admin package not found in node_modules. Install temporarily to migrate legacy Firestore data.");
  }

  const { createClient } = resolveSupabaseSdk();
  const supabase = createClient(supabaseUrl, supabaseSecret, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const existingFbApps = firebaseAdmin.getApps();
  const fbApp = existingFbApps.length
    ? existingFbApps[0]
    : firebaseAdmin.initializeApp({ credential: firebaseAdmin.cert(serviceAccount) });
  const fbAuth = firebaseAdmin.getAuth(fbApp);
  const fbDb = firebaseAdmin.getFirestore(fbApp);

  // 1. Migrate Auth users and build oldUid -> supabaseUuid map
  const uidMap = new Map();
  const existingUsersByEmail = new Map();
  let page = 1;
  while (true) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    for (const u of data.users) {
      if (u.email) existingUsersByEmail.set(u.email.toLowerCase(), u);
    }
    if (data.users.length < 200) break;
    page++;
  }

  let nextPageToken;
  let migratedUsers = 0;
  do {
    const res = await fbAuth.listUsers(1000, nextPageToken);
    for (const fbUser of res.users) {
      if (!fbUser.email) continue;
      const emailKey = fbUser.email.toLowerCase();
      const isAdmin = Boolean(fbUser.customClaims && fbUser.customClaims.admin === true);
      const existing = existingUsersByEmail.get(emailKey);
      if (existing) {
        uidMap.set(fbUser.uid, existing.id);
        await supabase.auth.admin.updateUserById(existing.id, {
          app_metadata: {
            ...(existing.app_metadata || {}),
            admin: isAdmin || Boolean(existing.app_metadata?.admin),
            migrated_from_firebase_uid: fbUser.uid,
          },
        });
      } else {
        const { data: created, error } = await supabase.auth.admin.createUser({
          email: fbUser.email,
          email_confirm: Boolean(fbUser.emailVerified),
          user_metadata: {
            name: fbUser.displayName || "",
            photoURL: fbUser.photoURL || "",
          },
          app_metadata: {
            admin: isAdmin,
            migrated_from_firebase_uid: fbUser.uid,
          },
        });
        if (error) {
          console.warn(`Skipped Auth user ${fbUser.uid}:`, error.message);
        } else if (created.user) {
          uidMap.set(fbUser.uid, created.user.id);
          existingUsersByEmail.set(emailKey, created.user);
          migratedUsers++;
        }
      }
    }
    nextPageToken = res.pageToken;
  } while (nextPageToken);

  const mapUid = (oldUid) => (oldUid && uidMap.get(oldUid)) || oldUid;

  // 2. Categories & Services
  const [catSnap, svcSnap, userSnap, workerSnap, bookingSnap, settingsSnap, dlqSnap] = await Promise.all([
    fbDb.collection("categories").get(),
    fbDb.collection("services").get(),
    fbDb.collection("users").get(),
    fbDb.collection("workers").get(),
    fbDb.collection("bookings").get(),
    fbDb.collection("settings").get(),
    fbDb.collection("dead_letter_queue").get(),
  ]);

  if (!catSnap.empty) {
    const rows = catSnap.docs.map((d) => {
      const x = d.data() || {};
      return {
        id: d.id,
        label: x.label || d.id,
        color: x.color || "#0F766E",
        bg_color: x.bgColor || "#E7F5F2",
        subcategories: Array.isArray(x.subcategories) ? x.subcategories : [],
        sort_order: Number(x.sortOrder ?? 0),
        is_active: x.isActive !== false,
        updated_by: x.updatedBy || null,
        updated_at: isoOrNull(x.updatedAt) || new Date().toISOString(),
      };
    });
    const { error } = await supabase.from("categories").upsert(rows, { onConflict: "id" });
    if (error) throw error;
  }

  if (!svcSnap.empty) {
    const rows = svcSnap.docs.map((d) => {
      const x = d.data() || {};
      return {
        id: d.id,
        category: x.category || "electrical",
        subcategory: x.subcategory || "General Service",
        name: x.name || "Service",
        description: x.description || "",
        base_price: Math.max(0, Math.round(Number(x.basePrice ?? 0))),
        discounted_price: x.discountedPrice != null ? Math.max(0, Math.round(Number(x.discountedPrice))) : null,
        duration: Math.max(15, Math.round(Number(x.duration ?? 60))),
        rating: Number(x.rating ?? 0),
        review_count: Math.max(0, Math.round(Number(x.reviewCount ?? 0))),
        inclusions: Array.isArray(x.inclusions) ? x.inclusions : [],
        exclusions: Array.isArray(x.exclusions) ? x.exclusions : [],
        image_url: x.imageUrl || null,
        is_most_booked: Boolean(x.isMostBooked),
        is_active: x.isActive !== false,
        updated_by: x.updatedBy || null,
        created_at: isoOrNull(x.createdAt) || new Date().toISOString(),
        updated_at: isoOrNull(x.updatedAt) || new Date().toISOString(),
      };
    });
    const { error } = await supabase.from("services").upsert(rows, { onConflict: "id" });
    if (error) throw error;
  }

  if (!userSnap.empty) {
    const rows = userSnap.docs.map((d) => {
      const x = d.data() || {};
      return {
        id: mapUid(d.id),
        email: x.email || null,
        name: x.name || "Homies Customer",
        phone: x.phone || "",
        photo_url: x.photoURL || "",
        membership: ["FREE", "SMART_CARE", "FAMILY_CARE_PLUS"].includes(x.membership) ? x.membership : "FREE",
        account_status: x.accountStatus === "SUSPENDED" ? "SUSPENDED" : "ACTIVE",
        addresses: Array.isArray(x.addresses) ? x.addresses : [],
        notifications: x.notifications || { whatsapp: true, sms: true },
        health_card: x.healthCard || null,
        admin_notes: x.adminNotes || null,
        created_at: isoOrNull(x.createdAt) || new Date().toISOString(),
        updated_at: isoOrNull(x.updatedAt) || new Date().toISOString(),
      };
    });
    const { error } = await supabase.from("profiles").upsert(rows, { onConflict: "id" });
    if (error) throw error;
  }

  if (!workerSnap.empty) {
    const rows = workerSnap.docs.map((d) => {
      const x = d.data() || {};
      return {
        id: mapUid(d.id),
        partner_ref: x.partnerRef || null,
        email: x.email || null,
        name: x.name || "Partner",
        phone: x.phone || "",
        alt_phone: x.altPhone || null,
        city: x.city || "Prayagraj",
        pincode: x.pincode || "211001",
        areas: Array.isArray(x.areas) ? x.areas : [],
        service_pincodes: Array.isArray(x.servicePincodes) ? x.servicePincodes : [],
        primary_category: x.primaryCategory || (Array.isArray(x.categories) && x.categories[0]) || "electrical",
        categories: Array.isArray(x.categories) ? x.categories : [],
        skills: Array.isArray(x.skills) ? x.skills : [],
        subskills: Array.isArray(x.subskills) ? x.subskills : [],
        experience: typeof x.experience === "string" && x.experience.trim() ? x.experience.trim() : "1-3",
        has_own_tools: x.hasOwnTools !== false,
        id_type: x.idType || "Aadhaar",
        aadhaar_last4: x.aadhaarLast4 || "0000",
        pan_masked: x.panMasked || null,
        bank_last4: x.bankLast4 || "0000",
        ifsc_code: x.ifscCode || "",
        upi_id: x.upiId || null,
        aadhaar_doc_name: x.aadhaarDocName || "aadhaar.pdf",
        aadhaar_doc_path: x.aadhaarDocPath || null,
        pan_doc_name: x.panDocName || null,
        pan_doc_path: x.panDocPath || null,
        jobs: Math.max(0, Math.round(Number(x.jobs ?? 0))),
        rating: Number(x.rating ?? 0),
        wallet_balance: Math.max(0, Math.round(Number(x.walletBalance ?? 0))),
        kyc_status: ["PENDING", "VERIFIED", "REJECTED"].includes(x.kycStatus) ? x.kycStatus : "PENDING",
        kyc_rejection_reason: x.kycRejectionReason || null,
        is_available: Boolean(x.isAvailable),
        kyc_reviewed_by: x.kycReviewedBy || null,
        kyc_reviewed_at: isoOrNull(x.kycReviewedAt),
        submitted_at: isoOrNull(x.submittedAt) || new Date().toISOString(),
        updated_at: isoOrNull(x.updatedAt) || new Date().toISOString(),
      };
    });
    const { error } = await supabase.from("workers").upsert(rows, { onConflict: "id" });
    if (error) throw error;
  }

  if (!bookingSnap.empty) {
    const rows = bookingSnap.docs.map((d) => {
      const x = d.data() || {};
      return {
        id: d.id,
        user_id: mapUid(x.userId || ""),
        service_id: x.serviceId || "s1",
        service_name: x.serviceName || "Service",
        service_category: x.serviceCategory || "electrical",
        service_image: x.serviceImage || null,
        status: x.status || "BOOKING_CONFIRMED",
        worker_id: x.workerId ? mapUid(x.workerId) : null,
        worker_name: x.workerName || null,
        worker_phone: x.workerPhone || null,
        customer_name: x.customerName || null,
        customer_phone: x.customerPhone || null,
        address: x.address || {},
        coverage_checked_at: isoOrNull(x.coverageCheckedAt),
        scheduled_at: isoOrNull(x.scheduledAt) || new Date().toISOString(),
        notes: x.notes || null,
        admin_note: x.adminNote || null,
        payment_method: x.paymentMethod || "CASH",
        payment_status: x.paymentStatus || "PAY_ON_COMPLETION",
        total_amount: Math.max(0, Math.round(Number(x.totalAmount ?? 0))),
        start_otp: x.startOtp || null,
        end_otp: x.endOtp || null,
        start_otp_attempts: Number(x.startOtpAttempts ?? 0),
        end_otp_attempts: Number(x.endOtpAttempts ?? 0),
        completed_at: isoOrNull(x.completedAt),
        updated_by: x.updatedBy || null,
        created_at: isoOrNull(x.createdAt) || new Date().toISOString(),
        updated_at: isoOrNull(x.updatedAt) || new Date().toISOString(),
      };
    });
    const { error } = await supabase.from("bookings").upsert(rows, { onConflict: "id" });
    if (error) throw error;
  }

  for (const d of settingsSnap.docs) {
    const x = d.data() || {};
    if (d.id === "platform") {
      await supabase.from("platform_settings").upsert(
        {
          id: "platform",
          platform_name: x.platformName || "Homies",
          city: x.city || "Prayagraj",
          commission: String(x.commission ?? "25"),
          service_radius: String(x.serviceRadius ?? "10"),
          min_payout: String(x.minPayout ?? "500"),
          max_discount: String(x.maxDiscount ?? "30"),
          auto_assign: x.autoAssign !== false,
          maintenance_mode: Boolean(x.maintenanceMode),
          support_email: x.supportEmail || "rayaraservices@gmail.com",
          support_phone: x.supportPhone || "+91 91980 65478",
          notifs: x.notifs || undefined,
          updated_by: x.updatedBy || null,
          updated_at: isoOrNull(x.updatedAt) || new Date().toISOString(),
        },
        { onConflict: "id" }
      );
    } else if (d.id === "pricing") {
      await supabase.from("platform_settings").upsert(
        {
          id: "pricing",
          membership_plans: x.membershipPlans || null,
          coupons: x.coupons || null,
          updated_by: x.updatedBy || null,
          updated_at: isoOrNull(x.updatedAt) || new Date().toISOString(),
        },
        { onConflict: "id" }
      );
    }
  }

  if (!dlqSnap.empty) {
    const rows = dlqSnap.docs.map((d) => {
      const x = d.data() || {};
      return {
        id: d.id,
        topic: x.topic || "unknown_job",
        correlation_id: x.correlationId || null,
        payload_summary: x.payloadSummary || {},
        error_message: x.errorMessage || "Job failed",
        attempts: Number(x.attempts ?? 1),
        status: ["FAILED", "RETRYING", "RESOLVED"].includes(x.status) ? x.status : "FAILED",
        created_at: isoOrNull(x.createdAt) || new Date().toISOString(),
        next_retry_at: isoOrNull(x.nextRetryAt) || new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
    });
    await supabase.from("dead_letter_queue").upsert(rows, { onConflict: "id" });
  }

  console.log(
    JSON.stringify(
      {
        mode: "applied",
        migratedAuthUsers: migratedUsers,
        uidMappings: uidMap.size,
        categories: catSnap.size,
        services: svcSnap.size,
        profiles: userSnap.size,
        workers: workerSnap.size,
        bookings: bookingSnap.size,
        settings: settingsSnap.size,
        deadLetters: dlqSnap.size,
      },
      null,
      2
    )
  );
}

main().catch((err) => {
  console.error("Firestore-to-Supabase migration failed:", err.message || err);
  process.exit(1);
});
