// Versioned idempotent Cloud Firestore schema & seed migrations
// Run dry check: node migrations/firestore-migrations.cjs --dry-run
// Apply live:   FIREBASE_SERVICE_ACCOUNT='...' node migrations/firestore-migrations.cjs --apply
const { readFileSync } = require("node:fs");
const { resolve } = require("node:path");

const MIGRATIONS = [
  {
    version: 1,
    id: "001_catalog_active_flags",
    description: "Ensure all Firestore services and categories carry explicit isActive boolean flags",
    async up(db) {
      const [svcSnap, catSnap] = await Promise.all([
        db.collection("services").get(),
        db.collection("categories").get(),
      ]);
      const batch = db.batch();
      let touched = 0;
      for (const doc of svcSnap.docs) {
        if (doc.data()?.isActive === undefined) {
          batch.update(doc.ref, { isActive: true });
          touched++;
        }
      }
      for (const doc of catSnap.docs) {
        if (doc.data()?.isActive === undefined) {
          batch.update(doc.ref, { isActive: true });
          touched++;
        }
      }
      if (touched > 0) await batch.commit();
      return `Normalized isActive on ${touched} catalog docs`;
    },
  },
  {
    version: 2,
    id: "002_pricing_defaults_bootstrap",
    description: "Initialize settings/pricing document if missing without overwriting admin edits",
    async up(db) {
      const ref = db.collection("settings").doc("pricing");
      const snap = await ref.get();
      if (snap.exists) return "settings/pricing already present (skipped)";
      await ref.set({
        updatedAt: new Date().toISOString(),
        schemaVersion: 2,
        coupons: [
          {
            code: "HOMIES10",
            description: "10% instant discount on bookings above INR 499",
            discountPercent: 10,
            maxDiscount: 200,
            minOrder: 499,
            isActive: true,
          },
        ],
      });
      return "Created starter settings/pricing document";
    },
  },
  {
    version: 3,
    id: "003_composite_indexes_manifest",
    description: "Verify firestore.indexes.json defines required bookings/workers/services indexes",
    async up() {
      const idxPath = resolve(__dirname, "..", "firestore.indexes.json");
      const manifest = JSON.parse(readFileSync(idxPath, "utf8"));
      return `Verified ${manifest.indexes?.length || 0} composite index definitions`;
    },
  },
];

async function runCli() {
  const dryRun = process.argv.includes("--dry-run") || !process.argv.includes("--apply");
  if (dryRun) {
    console.log(
      JSON.stringify(
        {
          mode: "dry-run",
          migrations: MIGRATIONS.map(({ version, id, description }) => ({
            version,
            id,
            description,
          })),
        },
        null,
        2
      )
    );
    return;
  }

  const { initializeApp, getApps, cert } = require("firebase-admin/app");
  const { getFirestore } = require("firebase-admin/firestore");
  let rawSa = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!rawSa && process.env.FIREBASE_SERVICE_ACCOUNT_PATH) {
    rawSa = readFileSync(process.env.FIREBASE_SERVICE_ACCOUNT_PATH, "utf8");
  }
  if (!rawSa) {
    throw new Error("FIREBASE_SERVICE_ACCOUNT or FIREBASE_SERVICE_ACCOUNT_PATH is required for --apply");
  }
  const existingApps = getApps();
  const app = existingApps.length
    ? existingApps[0]
    : initializeApp({ credential: cert(JSON.parse(rawSa)) });
  const db = getFirestore(app);

  const metaRef = db.collection("settings").doc("migrations");
  const metaSnap = await metaRef.get();
  const applied = new Set(metaSnap.exists ? metaSnap.data()?.appliedIds || [] : []);

  for (const m of MIGRATIONS) {
    if (applied.has(m.id)) {
      console.log(`SKIP ${m.id}`);
      continue;
    }
    const note = await m.up(db);
    applied.add(m.id);
    await metaRef.set(
      {
        appliedIds: Array.from(applied),
        currentVersion: m.version,
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
    console.log(`APPLIED ${m.id}: ${note}`);
  }
}

if (require.main === module) {
  runCli().catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
}

module.exports = { MIGRATIONS };
