"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { type AuthSessionUser, useFirebaseAuth } from "@/components/auth/AuthProvider";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import { Footer } from "@/components/layout/Footer";
import { PartnerHeader } from "@/components/worker/PartnerHeader";
import { TradeIcon } from "@/components/worker/TradeIcon";
import {
  formatWorkerCategories,
  mergeWorkerTrades,
  type WorkerRecord,
} from "@/lib/worker-trades";
import { METRO_CITIES } from "@/lib/constants";
import { useLiveCatalog } from "@/lib/use-catalog";
import { useAuthStore, type LoginMethod } from "@/lib/store";
import { fetchWithRetry } from "@/lib/resilient-fetch";
import { createIdempotencyKey, dedupeInFlight } from "@/lib/request-dedupe";
import { isServerAuthReady, resetServerAuthCache } from "@/lib/server-health";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import BuildIcon from "@mui/icons-material/Build";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import LoginIcon from "@mui/icons-material/Login";
import SearchIcon from "@mui/icons-material/Search";
import ErrorOutlineIcon from "@mui/icons-material/ErrorOutline";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import EmailIcon from "@mui/icons-material/Email";
import LockIcon from "@mui/icons-material/Lock";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import { clsx } from "clsx";

const DRAFT_STORAGE_KEY = "homies_worker_draft_v1";
const POPULAR_AREAS = ["Civil Lines", "Allahpur", "Naini", "George Town", "Katra", "Jhunsi"];
const MAX_DOC_BYTES = 5 * 1024 * 1024;

const COMPACT_EXPERIENCE = [
  { value: "0-1", label: "< 1 yr" },
  { value: "1-3", label: "1–3 yrs" },
  { value: "3-5", label: "3–5 yrs" },
  { value: "5-10", label: "5–10 yrs" },
  { value: "10+", label: "10+ yrs" },
] as const;

function stripIndianPrefix(phone?: string): string {
  if (!phone) return "";
  const digits = phone.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
  if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
  return digits.slice(0, 10);
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function WorkerRegisterPage() {
  const { firebaseUser, loading: authLoading } = useFirebaseAuth();
  const { setUser, setLoading: setStoreLoading } = useAuthStore();
  const { categories } = useLiveCatalog();
  const liveTrades = useMemo(() => mergeWorkerTrades(categories), [categories]);

  // Compact Earnings Estimator
  const [calcCat, setCalcCat] = useState<string>("electrical");
  const [jobsPerWeek, setJobsPerWeek] = useState<number>(20);

  // Existing server application
  const [existingWorker, setExistingWorker] = useState<WorkerRecord | null>(null);
  const [submittedWorker, setSubmittedWorker] = useState<WorkerRecord | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const [profileLoadError, setProfileLoadError] = useState("");
  const [serverReady, setServerReady] = useState<boolean | null>(null);

  // Streamlined 2-step form + Step 3 confirmation
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [showAltPhone, setShowAltPhone] = useState(false);
  const [showAllAreas, setShowAllAreas] = useState(false);
  const [areaSearch, setAreaSearch] = useState("");
  const [showPanSection, setShowPanSection] = useState(false);
  const [draftRestored, setDraftRestored] = useState(false);

  // Step 1: Work & Contact (Supports multiple job roles)
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [altPhone, setAltPhone] = useState("");
  const [selectedAreas, setSelectedAreas] = useState<string[]>(["Civil Lines"]);
  const [selectedCats, setSelectedCats] = useState<string[]>(["electrical"]);
  const [selectedSkills, setSelectedSkills] = useState<string[]>([
    "Fan Installation",
    "Switch / Socket Repair",
  ]);
  const [experience, setExperience] = useState("1-3");
  const [hasOwnTools, setHasOwnTools] = useState(true);

  // Step 2: KYC & Payout (Bank Details + optional UPI)
  const [aadhaarNumber, setAadhaarNumber] = useState("");
  const [panNumber, setPanNumber] = useState("");
  const [aadhaarFileInfo, setAadhaarFileInfo] = useState<{ name: string; size?: number } | null>(null);
  const [panFileInfo, setPanFileInfo] = useState<{ name: string; size?: number } | null>(null);
  const [bankAccount, setBankAccount] = useState("");
  const [ifscCode, setIfscCode] = useState("");
  const [upiId, setUpiId] = useState("");

  // Inline Login / Account Creation on Step 2 (so Aadhaar & Bank fields aren't lost on redirect)
  const [showInlineAuth, setShowInlineAuth] = useState(false);
  const [inlineAuthMode, setInlineAuthMode] = useState<"signup" | "signin">("signup");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [showAuthPassword, setShowAuthPassword] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);

  // Submission & Feedback
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const formCardRef = useRef<HTMLDivElement>(null);
  const aadhaarInputRef = useRef<HTMLInputElement>(null);
  const panInputRef = useRef<HTMLInputElement>(null);
  const aadhaarFileObjRef = useRef<File | null>(null);
  const panFileObjRef = useRef<File | null>(null);
  const submittingAfterAuthRef = useRef(false);

  // Restore draft
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(DRAFT_STORAGE_KEY);
      if (!raw) return;
      const draft = JSON.parse(raw);
      if (typeof draft.name === "string") setName(draft.name);
      if (typeof draft.phone === "string") setPhone(draft.phone);
      if (typeof draft.altPhone === "string" && draft.altPhone) {
        setAltPhone(draft.altPhone);
        setShowAltPhone(true);
      }
      if (Array.isArray(draft.selectedAreas) && draft.selectedAreas.length > 0) {
        setSelectedAreas(draft.selectedAreas);
      }
      if (Array.isArray(draft.selectedCats) && draft.selectedCats.length > 0) {
        setSelectedCats(draft.selectedCats);
        setCalcCat(String(draft.selectedCats[0]));
      } else if (typeof draft.primaryCat === "string") {
        setSelectedCats([draft.primaryCat]);
        setCalcCat(draft.primaryCat);
      }
      if (Array.isArray(draft.selectedSkills) && draft.selectedSkills.length > 0) {
        setSelectedSkills(draft.selectedSkills);
      }
      if (typeof draft.experience === "string") setExperience(draft.experience);
      if (typeof draft.hasOwnTools === "boolean") setHasOwnTools(draft.hasOwnTools);
      if (typeof draft.ifscCode === "string" && draft.ifscCode) {
        setIfscCode(draft.ifscCode);
      }
      if (typeof draft.upiId === "string" && draft.upiId) {
        setUpiId(draft.upiId);
      }
      if (draft.aadhaarFileName) setAadhaarFileInfo({ name: String(draft.aadhaarFileName) });
      if (draft.panFileName) {
        setPanFileInfo({ name: String(draft.panFileName) });
        setShowPanSection(true);
      }
      if (draft.step === 2 || draft.step === 3) setStep(2);
      setDraftRestored(true);
    } catch {
      // Ignore malformed draft
    }
  }, []);

  // Pre-select trade from ?trade= query param if no draft or saved profile overrides it
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (existingWorker || sessionStorage.getItem(DRAFT_STORAGE_KEY)) return;
    const requestedTrade = new URLSearchParams(window.location.search).get("trade")?.trim();
    if (!requestedTrade) return;
    const matched = liveTrades.find((t) => t.id === requestedTrade);
    if (matched) {
      setSelectedCats([matched.id]);
      setCalcCat(matched.id);
      setSelectedSkills(matched.subcategories.slice(0, 2));
    }
  }, [existingWorker, liveTrades]);

  // Check server Firebase Admin readiness & hydrate signed-in worker record
  const loadExistingProfile = async (forceRecheck = false) => {
    if (submittingAfterAuthRef.current) return;
    if (forceRecheck) resetServerAuthCache();
    const ready = await isServerAuthReady();
    setServerReady(ready);

    if (!ready || authLoading || !firebaseUser) return;

    setLoadingProfile(true);
    setProfileLoadError("");
    try {
      await dedupeInFlight(`worker:register:load:${firebaseUser.uid}`, async () => {
        const token = await firebaseUser.getIdToken();
        const res = await fetchWithRetry("/api/worker", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) {
          setProfileLoadError("Could not load your saved technician profile.");
          return;
        }
        const data = await res.json();

        if (data?.worker) {
          const w = data.worker as WorkerRecord;
          setExistingWorker(w);
          const hasDraft = Boolean(sessionStorage.getItem(DRAFT_STORAGE_KEY));
          if (!hasDraft && !submittingAfterAuthRef.current) {
            if (w.name) setName(w.name);
            if (w.phone) setPhone(stripIndianPrefix(w.phone));
            if (w.altPhone) {
              setAltPhone(stripIndianPrefix(w.altPhone));
              setShowAltPhone(true);
            }
            if (w.areas?.length) setSelectedAreas(w.areas);
            const cats =
              w.categories && w.categories.length > 0
                ? w.categories
                : w.primaryCategory
                ? [w.primaryCategory]
                : [];
            if (cats.length > 0) {
              setSelectedCats(cats);
              setCalcCat(cats[0]);
            }
            if (w.subskills?.length) setSelectedSkills(w.subskills);
            if (w.experience) setExperience(w.experience);
            setHasOwnTools(Boolean(w.hasOwnTools));
            if (w.ifscCode) setIfscCode(w.ifscCode);
            if (w.upiId) setUpiId(w.upiId);
            if (w.aadhaarDocName) setAadhaarFileInfo({ name: w.aadhaarDocName });
            if (w.panDocName) {
              setPanFileInfo({ name: w.panDocName });
              setShowPanSection(true);
            }
          }
        } else {
          if (firebaseUser?.displayName) {
            setName((prev) => prev || firebaseUser.displayName || "");
          }
          if (firebaseUser?.phoneNumber) {
            setPhone((prev) => prev || stripIndianPrefix(firebaseUser.phoneNumber || ""));
          }
        }
      });
    } catch {
      setProfileLoadError("Network error while checking your profile.");
    } finally {
      setLoadingProfile(false);
    }
  };

  useEffect(() => {
    loadExistingProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authLoading, firebaseUser]);

  const activeTrade = useMemo(
    () => liveTrades.find((t) => t.id === calcCat) ?? liveTrades[0],
    [calcCat, liveTrades]
  );
  const monthlyEarning = Math.round(jobsPerWeek * activeTrade.ratePerJob * 4.3);

  const selectedTradeMetas = useMemo(
    () => liveTrades.filter((t) => selectedCats.includes(t.id)),
    [selectedCats, liveTrades]
  );

  const filteredAreas = useMemo(() => {
    const q = areaSearch.trim().toLowerCase();
    if (!q) return METRO_CITIES;
    return METRO_CITIES.filter(
      (loc) => loc.city.toLowerCase().includes(q) || loc.pincode.includes(q)
    );
  }, [areaSearch]);

  const saveDraft = (nextStep: 1 | 2) => {
    try {
      sessionStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({
          step: nextStep,
          name,
          phone,
          altPhone,
          selectedAreas,
          selectedCats,
          primaryCat: selectedCats[0] || "electrical",
          selectedSkills,
          experience,
          hasOwnTools,
          ifscCode,
          upiId,
          aadhaarFileName: aadhaarFileInfo?.name || "",
          panFileName: panFileInfo?.name || "",
        })
      );
    } catch {
      // Ignore quota errors
    }
  };

  const toggleArea = (city: string) => {
    setFormError("");
    setSelectedAreas((prev) =>
      prev.includes(city) ? prev.filter((a) => a !== city) : [...prev, city]
    );
  };

  const handleCategoryToggle = (catId: string) => {
    setFormError("");
    const exists = selectedCats.includes(catId);
    let nextCats: string[];
    if (exists) {
      if (selectedCats.length === 1) {
        setFormError("Keep at least 1 job role selected.");
        return;
      }
      nextCats = selectedCats.filter((id) => id !== catId);
      const remainingAllowed = new Set(
        liveTrades
          .filter((t) => nextCats.includes(t.id))
          .flatMap((t) => t.subcategories)
      );
      setSelectedSkills((prev) => prev.filter((s) => remainingAllowed.has(s)));
    } else {
      nextCats = [...selectedCats, catId];
      setCalcCat(catId);
      const addedMeta = liveTrades.find((t) => t.id === catId);
      if (addedMeta) {
        setSelectedSkills((prev) => {
          const hasAnyFromAdded = addedMeta.subcategories.some((s) => prev.includes(s));
          if (hasAnyFromAdded) return prev;
          return Array.from(new Set([...prev, ...addedMeta.subcategories.slice(0, 2)]));
        });
      }
    }
    setSelectedCats(nextCats);
  };

  const toggleSkill = (skill: string) => {
    setFormError("");
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const handleFilePick = (
    e: React.ChangeEvent<HTMLInputElement>,
    kind: "aadhaar" | "pan"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError("");

    const allowedMime = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf"]);
    if (!allowedMime.has(file.type)) {
      setFormError("Upload JPG, PNG, WebP or PDF.");
      e.target.value = "";
      return;
    }
    if (file.size > MAX_DOC_BYTES) {
      setFormError("Max file size is 5 MB.");
      e.target.value = "";
      return;
    }

    const info = { name: file.name, size: file.size };
    if (kind === "aadhaar") {
      aadhaarFileObjRef.current = file;
      setAadhaarFileInfo(info);
    } else {
      panFileObjRef.current = file;
      setPanFileInfo(info);
    }
  };

  const scrollToForm = () => {
    formCardRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleNextStep1 = () => {
    if (name.trim().length < 2) {
      setFormError("Enter your full name.");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(phone.trim())) {
      setFormError("Enter a valid 10-digit mobile number.");
      return;
    }
    if (altPhone.trim().length > 0 && !/^[6-9]\d{9}$/.test(altPhone.trim())) {
      setFormError("Alternate number must be 10 digits.");
      return;
    }
    if (selectedCats.length === 0) {
      setFormError("Select at least 1 job role.");
      return;
    }
    if (selectedSkills.length === 0) {
      setFormError("Select at least 1 skill under your chosen roles.");
      return;
    }
    if (selectedAreas.length === 0) {
      setFormError("Pick at least 1 work area.");
      return;
    }
    setFormError("");
    saveDraft(2);
    setStep(2);
    scrollToForm();
  };

  const validateStep2Fields = ():
    | {
        ok: true;
        cleanedAadhaar: string;
        cleanedPan: string;
        cleanedBank: string;
        cleanedIfsc: string;
        cleanedUpi: string;
      }
    | { ok: false } => {
    if (selectedCats.length === 0) {
      setFormError("Pick at least 1 job role on Step 1.");
      return { ok: false };
    }
    if (selectedSkills.length === 0) {
      setFormError("Pick at least 1 skill on Step 1.");
      return { ok: false };
    }

    const cleanedAadhaar = aadhaarNumber.replace(/\D/g, "");
    const hasSavedAadhaar = Boolean(existingWorker?.aadhaarLast4);
    if (!hasSavedAadhaar && !/^\d{12}$/.test(cleanedAadhaar)) {
      setFormError("Enter your 12-digit Aadhaar number.");
      return { ok: false };
    }
    if (cleanedAadhaar.length > 0 && !/^\d{12}$/.test(cleanedAadhaar)) {
      setFormError("Aadhaar must be 12 digits.");
      return { ok: false };
    }

    const cleanedPan = panNumber.trim().toUpperCase();
    if (cleanedPan.length > 0 && !/^[A-Z]{5}\d{4}[A-Z]$/.test(cleanedPan)) {
      setFormError("Invalid PAN format (e.g. ABCDE1234F).");
      return { ok: false };
    }

    if (!aadhaarFileInfo?.name) {
      setFormError("Attach Aadhaar photo or PDF.");
      return { ok: false };
    }

    const cleanedBank = bankAccount.replace(/\D/g, "");
    const cleanedIfsc = ifscCode.trim().toUpperCase();
    const cleanedUpi = upiId.trim();

    if (cleanedBank.length > 0 && (cleanedBank.length < 9 || cleanedBank.length > 18)) {
      setFormError("Bank account must be 9–18 digits.");
      return { ok: false };
    }
    if (cleanedBank.length > 0 && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(cleanedIfsc)) {
      setFormError("Enter a valid 11-character IFSC code.");
      return { ok: false };
    }
    if (cleanedIfsc.length > 0 && !cleanedBank && !existingWorker?.bankLast4) {
      setFormError("Enter your Bank Account number along with the IFSC code.");
      return { ok: false };
    }
    if (cleanedUpi.length > 0 && !/^[a-zA-Z0-9._\-]{2,64}@[a-zA-Z0-9]{2,32}$/.test(cleanedUpi)) {
      setFormError("Enter a valid UPI ID (e.g. name@oksbi).");
      return { ok: false };
    }
    const hasPayout =
      Boolean(cleanedUpi) ||
      Boolean(cleanedBank && cleanedIfsc) ||
      Boolean(existingWorker?.bankLast4 && cleanedIfsc);
    if (!hasPayout) {
      setFormError("Add your Bank Account & IFSC (or UPI ID) for payouts.");
      return { ok: false };
    }

    return {
      ok: true,
      cleanedAadhaar,
      cleanedPan,
      cleanedBank,
      cleanedIfsc,
      cleanedUpi,
    };
  };

  const submitWorkerForUser = async (
    targetUser: AuthSessionUser,
    payload: {
      cleanedAadhaar: string;
      cleanedPan: string;
      cleanedBank: string;
      cleanedIfsc: string;
      cleanedUpi: string;
    }
  ) => {
    if (serverReady === false) {
      saveDraft(2);
      setFormError(
        "Server setup needed: configure SUPABASE_SECRET_KEY in Vercel to save applications."
      );
      return;
    }

    setSubmitting(true);
    try {
      await dedupeInFlight(`worker:register:submit:${targetUser.uid}`, async () => {
        const token = await targetUser.getIdToken();

        const uploadDoc = async (docType: "aadhaar" | "pan", fileObj: File | null) => {
          if (!fileObj) return "";
          const fd = new FormData();
          fd.append("docType", docType);
          fd.append("file", fileObj);
          const upRes = await fetchWithRetry("/api/worker/kyc-upload", {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
            body: fd,
          });
          if (!upRes.ok) {
            const errJson = await upRes.json().catch(() => null);
            throw new Error(errJson?.error || `Failed to upload ${docType.toUpperCase()} document.`);
          }
          const upJson = await upRes.json();
          return typeof upJson?.path === "string" ? upJson.path : "";
        };

        const [aadhaarDocPath, panDocPath] = await Promise.all([
          uploadDoc("aadhaar", aadhaarFileObjRef.current),
          uploadDoc("pan", panFileObjRef.current),
        ]);

        const res = await fetchWithRetry("/api/worker", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            "Idempotency-Key": createIdempotencyKey("reg"),
          },
          body: JSON.stringify({
            name: name.trim(),
            phone: phone.trim(),
            altPhone: altPhone.trim(),
            areas: selectedAreas,
            primaryCategory: selectedCats[0] || "electrical",
            categories: selectedCats,
            subskills: selectedSkills,
            experience,
            hasOwnTools,
            aadhaarNumber: payload.cleanedAadhaar,
            panNumber: payload.cleanedPan,
            aadhaarDocName: aadhaarFileInfo?.name || "",
            ...(aadhaarDocPath ? { aadhaarDocPath } : {}),
            panDocName: panFileInfo?.name || "",
            ...(panDocPath ? { panDocPath } : {}),
            bankAccount: payload.cleanedBank,
            ifscCode: payload.cleanedIfsc,
            upiId: payload.cleanedUpi,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          setFormError(data?.error || "Could not submit right now.");
          return;
        }

        aadhaarFileObjRef.current = null;
        panFileObjRef.current = null;
        sessionStorage.removeItem(DRAFT_STORAGE_KEY);
        setDraftRestored(false);
        setShowInlineAuth(false);
        setSubmittedWorker(data.worker);
        setExistingWorker(data.worker);
        setStep(3);
        scrollToForm();
      });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Network error. Please retry.");
    } finally {
      setSubmitting(false);
      submittingAfterAuthRef.current = false;
    }
  };

  const syncUserAndSubmit = async (
    sbUser: {
      id: string;
      email?: string | null;
      phone?: string | null;
      user_metadata?: Record<string, unknown>;
    },
    accessToken: string,
    method: LoginMethod,
    payload: {
      cleanedAadhaar: string;
      cleanedPan: string;
      cleanedBank: string;
      cleanedIfsc: string;
      cleanedUpi: string;
    }
  ) => {
    const meta = sbUser.user_metadata ?? {};
    const metaName =
      (typeof meta.full_name === "string" && meta.full_name) ||
      (typeof meta.name === "string" && meta.name) ||
      "";
    const metaPhoto =
      (typeof meta.avatar_url === "string" && meta.avatar_url) ||
      (typeof meta.photoURL === "string" && meta.photoURL) ||
      "";
    const resolvedName = name.trim() || metaName || sbUser.email?.split("@")[0] || "Partner";

    if (await isServerAuthReady()) {
      await fetchWithRetry("/api/profile", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          name: resolvedName,
          ...(sbUser.email ? { email: sbUser.email } : {}),
          ...(metaPhoto ? { photoURL: metaPhoto } : {}),
          ...(phone.trim() ? { phone: `+91${phone.trim()}` } : {}),
        }),
      }).catch(() => {});
    }
    setUser(
      {
        id: sbUser.id,
        name: resolvedName,
        phone: phone.trim() ? `+91${phone.trim()}` : sbUser.phone ?? "",
        photoURL: metaPhoto || undefined,
        email: sbUser.email || undefined,
        membership: "FREE",
      },
      accessToken,
      method
    );

    const targetUser: AuthSessionUser = {
      uid: sbUser.id,
      email: sbUser.email ?? null,
      displayName: resolvedName,
      phoneNumber: sbUser.phone ?? null,
      photoURL: metaPhoto || null,
      getIdToken: async () => accessToken,
    };
    await submitWorkerForUser(targetUser, payload);
  };

  const handleSubmitApplication = async () => {
    setFormError("");
    const check = validateStep2Fields();
    if (!check.ok) return;

    if (!firebaseUser) {
      saveDraft(2);
      setShowInlineAuth(true);
      return;
    }

    await submitWorkerForUser(firebaseUser, check);
  };

  const handleInlineGoogleLoginAndSubmit = async () => {
    setFormError("");
    const check = validateStep2Fields();
    if (!check.ok) return;

    saveDraft(2);
    setAuthBusy(true);
    setStoreLoading(true);
    submittingAfterAuthRef.current = true;
    try {
      const supabase = getSupabaseBrowserClient();
      const { error: oauthErr } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent("/worker/register")}`,
        },
      });
      if (oauthErr) throw oauthErr;
    } catch {
      submittingAfterAuthRef.current = false;
      setFormError("Google login failed. Try Gmail & password below.");
      setAuthBusy(false);
      setStoreLoading(false);
    }
  };

  const handleInlineEmailLoginAndSubmit = async () => {
    setFormError("");
    const check = validateStep2Fields();
    if (!check.ok) return;

    const cleanEmail = authEmail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setFormError("Enter a valid Gmail or email address to create/login your account.");
      return;
    }
    if (authPassword.length < 6) {
      setFormError("Account password must be at least 6 characters.");
      return;
    }

    setAuthBusy(true);
    setStoreLoading(true);
    submittingAfterAuthRef.current = true;
    try {
      const supabase = getSupabaseBrowserClient();
      if (inlineAuthMode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password: authPassword,
          options: {
            data: { full_name: name.trim(), name: name.trim() },
          },
        });
        if (error) throw error;
        if (!data.user || !data.session?.access_token) {
          submittingAfterAuthRef.current = false;
          setFormError("Please confirm the link sent to your email, then click Sign In & Send.");
          setInlineAuthMode("signin");
          return;
        }
        await syncUserAndSubmit(data.user, data.session.access_token, "email", check);
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password: authPassword,
        });
        if (error) throw error;
        if (!data.user || !data.session?.access_token) {
          throw new Error("Session could not be started.");
        }
        await syncUserAndSubmit(data.user, data.session.access_token, "email", check);
      }
    } catch (err: unknown) {
      submittingAfterAuthRef.current = false;
      const msg =
        typeof err === "object" && err !== null && "message" in err
          ? String((err as { message?: unknown }).message).toLowerCase()
          : "";
      if (msg.includes("already registered") || msg.includes("already been registered")) {
        setInlineAuthMode("signin");
        setFormError("This email already has an account. Enter your password & tap Sign In & Send.");
      } else if (msg.includes("invalid login credentials")) {
        setFormError("Incorrect email or password. Try again or switch to Create Account.");
      } else {
        setFormError("Login failed. Please check details or use Google sign-in.");
      }
    } finally {
      setAuthBusy(false);
      setStoreLoading(false);
    }
  };

  // Extra custom areas selected outside the quick 6
  const extraAreasSelected = useMemo(
    () => selectedAreas.filter((a) => !POPULAR_AREAS.includes(a)),
    [selectedAreas]
  );

  return (
    <div className="min-h-screen flex flex-col bg-canvas text-ink overflow-x-hidden">
      <PartnerHeader
        partnerRef={existingWorker?.partnerRef}
        kycStatus={existingWorker?.kycStatus}
      />

      <main className="flex-1">
        {/* Compact Action-First Header Strip */}
        <section className="bg-gradient-to-br from-[#F0F5F3] via-[#E6F0EC] to-[#DCEAE5] dark:from-[#16232B] dark:via-[#14292F] dark:to-[#134E4A] border-b border-line">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-surface/90 border border-line text-primary text-[11px] font-bold">
                <VerifiedUserIcon sx={{ fontSize: 13 }} />
                0% Fee · Prayagraj
              </span>
            </div>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-ink tracking-tight mt-1.5">
              Join as a Technician
            </h1>
            <p className="text-xs sm:text-sm text-ink-secondary mt-0.5">
              2 quick steps · Direct UPI payouts
            </p>
          </div>
        </section>

        {/* Main Content (Edge-to-edge full screen on mobile, structured 2-column grid on desktop) */}
        <section className="max-w-7xl mx-auto px-0 sm:px-6 py-0 sm:py-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-5 items-start">
            {/* Primary Onboarding Section */}
            <div ref={formCardRef} className="lg:col-span-8 space-y-2 sm:space-y-3">
              {profileLoadError && (
                <div className="bg-accent-red-light border-y sm:border sm:rounded-2xl border-accent-red/25 px-4 py-3 flex items-center justify-between gap-3 text-xs text-accent-red font-semibold">
                  <span>{profileLoadError}</span>
                  <button
                    type="button"
                    onClick={() => loadExistingProfile(true)}
                    className="px-3 py-1.5 rounded-lg bg-accent-red text-white font-bold shrink-0 cursor-pointer"
                  >
                    Retry
                  </button>
                </div>
              )}

              {existingWorker && (
                <div className="bg-surface border-b sm:border sm:rounded-2xl border-line p-4 sm:shadow-card space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-bold bg-elevated border border-line px-2 py-0.5 rounded text-ink">
                        {existingWorker.partnerRef}
                      </span>
                      <span
                        className={clsx(
                          "font-bold px-2.5 py-0.5 rounded-full uppercase text-[11px]",
                          existingWorker.kycStatus === "VERIFIED"
                            ? "bg-primary-tint text-primary"
                            : existingWorker.kycStatus === "REJECTED"
                            ? "bg-accent-red-light text-accent-red"
                            : "bg-accent-amber-light text-status-warning border border-[#F4B544]/40"
                        )}
                      >
                        {existingWorker.kycStatus}
                      </span>
                      <span className="font-semibold text-ink">{existingWorker.name}</span>
                    </div>
                    <Link
                      href="/worker"
                      className="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline"
                    >
                      Open Job Portal
                      <ArrowForwardIcon sx={{ fontSize: 14 }} />
                    </Link>
                  </div>
                  {existingWorker.kycStatus === "REJECTED" && (
                    <p className="text-xs text-accent-red font-medium">
                      KYC needs correction. Please update your Aadhaar, document, or payout details and save again.
                    </p>
                  )}
                </div>
              )}

              {!authLoading && !firebaseUser && (
                <div className="bg-primary-tint/70 border-y sm:border sm:rounded-2xl border-primary/25 px-4 py-3 flex items-center justify-between gap-3">
                  <p className="text-xs font-semibold text-ink">
                    Enter your details now — log in on Step 2 to send request to Admin.
                  </p>
                  <Link
                    href="/auth?next=/worker/register"
                    onClick={() => saveDraft(step === 3 ? 2 : step)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-primary-cta hover:bg-primary-deep text-white text-xs font-bold shrink-0 transition-colors min-h-[36px]"
                  >
                    <LoginIcon sx={{ fontSize: 15 }} />
                    Sign In
                  </Link>
                </div>
              )}

              {draftRestored && step !== 3 && (
                <p className="text-[11px] font-semibold text-primary px-4 sm:px-1">
                  ✓ Draft restored
                </p>
              )}

              <div className="bg-surface border-y sm:border sm:rounded-2xl border-line sm:shadow-card overflow-hidden">
                {/* Clean 2-Step Bar */}
                <div className="bg-elevated/60 border-b border-line px-4 sm:px-6 py-3.5">
                  <div className="flex items-center gap-3">
                    {[
                      { n: 1 as const, label: "Work & Contact" },
                      { n: 2 as const, label: "KYC & Payout" },
                    ].map((s, idx) => {
                      const done = step > s.n;
                      const active = step === s.n;
                      return (
                        <React.Fragment key={s.n}>
                          <button
                            type="button"
                            disabled={s.n > step || step === 3}
                            onClick={() => {
                              if (s.n < step && step !== 3) {
                                setFormError("");
                                setStep(s.n);
                              }
                            }}
                            className={clsx(
                              "flex items-center gap-2 text-left",
                              s.n < step && step !== 3 ? "cursor-pointer" : "cursor-default"
                            )}
                          >
                            <span
                              className={clsx(
                                "w-7 h-7 rounded-full flex items-center justify-center text-xs font-extrabold border shrink-0",
                                done || active
                                  ? "bg-primary-cta text-white border-primary-cta"
                                  : "bg-surface text-ink-secondary border-line"
                              )}
                            >
                              {done ? <CheckCircleIcon sx={{ fontSize: 16 }} /> : s.n}
                            </span>
                            <span
                              className={clsx(
                                "text-xs font-bold",
                                active || done ? "text-primary" : "text-ink-secondary"
                              )}
                            >
                              {s.label}
                            </span>
                          </button>
                          {idx === 0 && (
                            <div
                              className={clsx(
                                "flex-1 h-0.5 rounded",
                                step > 1 ? "bg-primary-cta" : "bg-line"
                              )}
                            />
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>

                {/* Form Error Alert */}
                {formError && (
                  <div className="mx-4 sm:mx-6 mt-4 p-3 rounded-xl bg-accent-red-light border border-accent-red/25 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs text-accent-red font-semibold">
                      <ErrorOutlineIcon sx={{ fontSize: 17 }} className="shrink-0" />
                      <span>{formError}</span>
                    </div>
                    {!firebaseUser && (
                      <Link
                        href="/auth?next=/worker/register"
                        onClick={() => saveDraft(2)}
                        className="px-3 py-1 rounded-lg bg-primary-cta text-white text-xs font-bold shrink-0 hover:bg-primary-deep"
                      >
                        Sign In
                      </Link>
                    )}
                  </div>
                )}

                {loadingProfile ? (
                  <div className="p-8 text-center text-xs text-ink-secondary">
                    Loading profile...
                  </div>
                ) : (
                  <div className="p-4 sm:p-6">
                    {/* ─── STEP 1: Work & Contact ─── */}
                    {step === 1 && (
                      <div className="space-y-5">
                        {/* Name & Mobile */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                          <div>
                            <label className="block text-xs font-bold text-ink mb-1.5">
                              Full Name <span className="text-accent-red">*</span>
                            </label>
                            <input
                              type="text"
                              value={name}
                              onChange={(e) => setName(e.target.value)}
                              placeholder="e.g. Rajesh Kumar"
                              className="w-full h-11 px-3.5 text-sm bg-canvas text-ink placeholder:text-ink-secondary border border-line rounded-xl focus:outline-none focus:border-primary"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-ink mb-1.5">
                              Mobile Number <span className="text-accent-red">*</span>
                            </label>
                            <div className="flex h-11 bg-canvas border border-line rounded-xl overflow-hidden focus-within:border-primary">
                              <span className="px-3 bg-elevated border-r border-line flex items-center text-xs font-bold text-ink-secondary">
                                +91
                              </span>
                              <input
                                type="tel"
                                maxLength={10}
                                value={phone}
                                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                                placeholder="9876543210"
                                className="flex-1 px-3 text-sm bg-transparent text-ink placeholder:text-ink-secondary focus:outline-none"
                              />
                            </div>
                          </div>
                        </div>

                        {showAltPhone ? (
                          <div>
                            <div className="flex items-center justify-between mb-1.5">
                              <label className="text-xs font-bold text-ink">
                                Alternate / WhatsApp (Optional)
                              </label>
                              <button
                                type="button"
                                onClick={() => {
                                  setAltPhone("");
                                  setShowAltPhone(false);
                                }}
                                className="text-[11px] font-semibold text-ink-secondary hover:text-accent-red"
                              >
                                Remove
                              </button>
                            </div>
                            <div className="flex h-11 sm:max-w-xs bg-canvas border border-line rounded-xl overflow-hidden focus-within:border-primary">
                              <span className="px-3 bg-elevated border-r border-line flex items-center text-xs font-bold text-ink-secondary">
                                +91
                              </span>
                              <input
                                type="tel"
                                maxLength={10}
                                value={altPhone}
                                onChange={(e) => setAltPhone(e.target.value.replace(/\D/g, ""))}
                                placeholder="10-digit number"
                                className="flex-1 px-3 text-sm bg-transparent text-ink placeholder:text-ink-secondary focus:outline-none"
                              />
                            </div>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setShowAltPhone(true)}
                            className="text-xs font-semibold text-primary hover:underline"
                          >
                            + Add alternate number (optional)
                          </button>
                        )}

                        {/* Multi-Role Trade Selection */}
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <label className="text-xs font-bold text-ink">
                              Job Roles (Select 1 or more) <span className="text-accent-red">*</span>
                            </label>
                            <span className="text-[11px] font-bold text-primary bg-primary-tint px-2 py-0.5 rounded-full">
                              {selectedCats.length} {selectedCats.length === 1 ? "role" : "roles"} picked
                            </span>
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {liveTrades.map((trade) => {
                              const active = selectedCats.includes(trade.id);
                              return (
                                <button
                                  key={trade.id}
                                  type="button"
                                  aria-pressed={active}
                                  onClick={() => handleCategoryToggle(trade.id)}
                                  className={clsx(
                                    "relative p-2.5 rounded-xl border text-left transition-all cursor-pointer flex items-center gap-2.5",
                                    active
                                      ? "border-primary bg-primary-tint/75 ring-1 ring-primary/35"
                                      : "border-line bg-surface hover:border-primary/50"
                                  )}
                                >
                                  <span
                                    className={clsx(
                                      "w-8 h-8 rounded-lg flex items-center justify-center shrink-0",
                                      active
                                        ? "bg-primary-cta text-white"
                                        : "bg-primary-tint text-primary"
                                    )}
                                  >
                                    <TradeIcon category={trade.id} size={17} />
                                  </span>
                                  <div className="min-w-0 flex-1">
                                    <p className="text-xs font-bold text-ink truncate">
                                      {trade.label}
                                    </p>
                                    <p className="text-[10px] font-semibold text-primary">
                                      ₹{trade.ratePerJob}/job
                                    </p>
                                  </div>
                                  {active && (
                                    <span className="text-[11px] font-extrabold text-primary shrink-0">
                                      ✓
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Grouped Sub-skills Across All Selected Job Roles */}
                        <div className="space-y-3">
                          <label className="block text-xs font-bold text-ink">
                            Skills Across Selected Roles ({selectedSkills.length} picked){" "}
                            <span className="text-accent-red">*</span>
                          </label>
                          {selectedTradeMetas.map((meta) => (
                            <div
                              key={meta.id}
                              className="p-3 rounded-xl border border-line bg-elevated/35 space-y-2"
                            >
                              <div className="flex items-center gap-1.5 text-[11px] font-bold text-primary">
                                <TradeIcon category={meta.id} size={14} />
                                <span>{meta.label} Skills</span>
                              </div>
                              <div className="flex flex-wrap gap-1.5">
                                {meta.subcategories.map((sub) => {
                                  const active = selectedSkills.includes(sub);
                                  return (
                                    <button
                                      key={`${meta.id}:${sub}`}
                                      type="button"
                                      onClick={() => toggleSkill(sub)}
                                      className={clsx(
                                        "px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer",
                                        active
                                          ? "bg-primary-cta text-white border-primary-cta"
                                          : "bg-surface text-ink border-line hover:border-primary"
                                      )}
                                    >
                                      {active ? "✓ " : "+ "}
                                      {sub}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Experience & Tool Kit */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="space-y-1.5">
                            <span className="block text-xs font-bold text-ink">Experience</span>
                            <div className="flex flex-wrap gap-1.5">
                              {COMPACT_EXPERIENCE.map((opt) => (
                                <button
                                  key={opt.value}
                                  type="button"
                                  onClick={() => setExperience(opt.value)}
                                  className={clsx(
                                    "px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors",
                                    experience === opt.value
                                      ? "bg-primary-cta text-white border-primary-cta"
                                      : "bg-elevated text-ink border-line hover:border-primary"
                                  )}
                                >
                                  {opt.label}
                                </button>
                              ))}
                            </div>
                          </div>

                          <label className="h-10 px-3.5 rounded-xl border border-line bg-elevated/60 inline-flex items-center gap-2.5 cursor-pointer self-start sm:self-end shrink-0">
                            <BuildIcon sx={{ fontSize: 15 }} className="text-primary" />
                            <span className="text-xs font-bold text-ink">Own tool kit</span>
                            <input
                              type="checkbox"
                              checked={hasOwnTools}
                              onChange={(e) => setHasOwnTools(e.target.checked)}
                              className="w-4 h-4 accent-[#0F766E]"
                            />
                          </label>
                        </div>

                        {/* Compact Work Areas */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <label className="text-xs font-bold text-ink">
                              Work Areas ({selectedAreas.length}) <span className="text-accent-red">*</span>
                            </label>
                            <button
                              type="button"
                              onClick={() => setShowAllAreas((v) => !v)}
                              className="inline-flex items-center gap-0.5 text-xs font-semibold text-primary hover:underline"
                            >
                              {showAllAreas ? "Show fewer" : `More zones (${METRO_CITIES.length})`}
                              <ExpandMoreIcon
                                sx={{ fontSize: 16 }}
                                className={clsx(
                                  "transition-transform",
                                  showAllAreas && "rotate-180"
                                )}
                              />
                            </button>
                          </div>

                          {!showAllAreas ? (
                            <div className="flex flex-wrap gap-1.5">
                              {[...POPULAR_AREAS, ...extraAreasSelected].map((city) => {
                                const active = selectedAreas.includes(city);
                                return (
                                  <button
                                    key={city}
                                    type="button"
                                    onClick={() => toggleArea(city)}
                                    className={clsx(
                                      "px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors",
                                      active
                                        ? "bg-primary-cta text-white border-primary-cta"
                                        : "bg-elevated text-ink border-line hover:border-primary"
                                    )}
                                  >
                                    {active ? "✓ " : ""}
                                    {city}
                                  </button>
                                );
                              })}
                            </div>
                          ) : (
                            <div className="space-y-2">
                              <div className="relative">
                                <SearchIcon
                                  sx={{ fontSize: 16 }}
                                  className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-secondary"
                                />
                                <input
                                  type="text"
                                  value={areaSearch}
                                  onChange={(e) => setAreaSearch(e.target.value)}
                                  placeholder="Search area or pincode..."
                                  className="w-full h-10 pl-9 pr-3 text-xs bg-canvas text-ink placeholder:text-ink-secondary border border-line rounded-xl focus:outline-none focus:border-primary"
                                />
                              </div>
                              <div className="max-h-44 overflow-y-auto border border-line rounded-xl p-2.5 bg-elevated/40 flex flex-wrap gap-1.5">
                                {filteredAreas.map((loc) => {
                                  const active = selectedAreas.includes(loc.city);
                                  return (
                                    <button
                                      key={loc.city}
                                      type="button"
                                      onClick={() => toggleArea(loc.city)}
                                      className={clsx(
                                        "px-2.5 py-1 rounded-lg text-xs font-semibold border transition-colors flex items-center gap-1",
                                        active
                                          ? "bg-primary-cta text-white border-primary-cta"
                                          : "bg-surface text-ink border-line hover:border-primary"
                                      )}
                                    >
                                      <span>{loc.city}</span>
                                      <span
                                        className={clsx(
                                          "text-[10px]",
                                          active ? "text-white/80" : "text-ink-secondary"
                                        )}
                                      >
                                        {loc.pincode}
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="pt-1 flex justify-end">
                          <button
                            type="button"
                            onClick={handleNextStep1}
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-primary-cta hover:bg-primary-deep text-white font-semibold text-sm shadow-xs min-h-[44px] transition-colors cursor-pointer"
                          >
                            Next: ID &amp; Payout
                            <ArrowForwardIcon sx={{ fontSize: 18 }} />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* ─── STEP 2: Simple KYC & Payout ─── */}
                    {step === 2 && (
                      <div className="space-y-5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-bold text-ink mb-1.5">
                              Aadhaar Number (12 digits){" "}
                              {!existingWorker?.aadhaarLast4 && (
                                <span className="text-accent-red">*</span>
                              )}
                            </label>
                            <input
                              type="text"
                              inputMode="numeric"
                              maxLength={14}
                              value={aadhaarNumber}
                              onChange={(e) =>
                                setAadhaarNumber(e.target.value.replace(/[^\d\s]/g, ""))
                              }
                              placeholder={
                                existingWorker?.aadhaarLast4
                                  ? `•••• •••• ${existingWorker.aadhaarLast4}`
                                  : "1234 5678 9012"
                              }
                              className="w-full h-11 px-3.5 text-sm bg-canvas text-ink placeholder:text-ink-secondary border border-line rounded-xl focus:outline-none focus:border-primary font-mono"
                            />
                          </div>

                          <div>
                            <label className="block text-xs font-bold text-ink mb-1.5">
                              Aadhaar Photo / PDF{" "}
                              {!aadhaarFileInfo && <span className="text-accent-red">*</span>}
                            </label>
                            <input
                              ref={aadhaarInputRef}
                              type="file"
                              accept="image/*,.pdf"
                              onChange={(e) => handleFilePick(e, "aadhaar")}
                              className="sr-only"
                              id="aadhaar-upload-input"
                            />
                            {aadhaarFileInfo ? (
                              <div className="h-11 flex items-center justify-between gap-2 bg-primary-tint/45 border border-primary/35 rounded-xl px-3">
                                <span className="text-xs font-bold text-ink truncate">
                                  {aadhaarFileInfo.name}
                                  {aadhaarFileInfo.size
                                    ? ` (${formatFileSize(aadhaarFileInfo.size)})`
                                    : ""}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    aadhaarFileObjRef.current = null;
                                    setAadhaarFileInfo(null);
                                    if (aadhaarInputRef.current) aadhaarInputRef.current.value = "";
                                  }}
                                  aria-label="Remove Aadhaar file"
                                  className="p-1 text-ink-secondary hover:text-accent-red"
                                >
                                  <DeleteOutlineIcon sx={{ fontSize: 16 }} />
                                </button>
                              </div>
                            ) : (
                              <label
                                htmlFor="aadhaar-upload-input"
                                className="h-11 px-3 rounded-xl bg-primary-tint/40 border border-dashed border-primary text-primary text-xs font-bold flex items-center justify-center gap-1.5 hover:bg-primary-tint transition-colors cursor-pointer"
                              >
                                <CloudUploadIcon sx={{ fontSize: 16 }} />
                                Upload Aadhaar Photo
                              </label>
                            )}
                          </div>
                        </div>

                        {/* Optional PAN Collapsible */}
                        {showPanSection ? (
                          <div className="p-3.5 rounded-xl border border-line bg-elevated/40 space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-ink">
                                PAN Details (Optional)
                              </span>
                              <button
                                type="button"
                                onClick={() => setShowPanSection(false)}
                                className="text-[11px] font-semibold text-ink-secondary hover:text-ink"
                              >
                                Hide
                              </button>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <input
                                type="text"
                                maxLength={10}
                                value={panNumber}
                                onChange={(e) => setPanNumber(e.target.value.toUpperCase())}
                                placeholder={existingWorker?.panMasked || "PAN: ABCDE1234F"}
                                className="h-10 px-3 text-sm bg-canvas text-ink placeholder:text-ink-secondary border border-line rounded-xl focus:outline-none focus:border-primary font-mono uppercase"
                              />
                              <div>
                                <input
                                  ref={panInputRef}
                                  type="file"
                                  accept="image/*,.pdf"
                                  onChange={(e) => handleFilePick(e, "pan")}
                                  className="sr-only"
                                  id="pan-upload-input"
                                />
                                {panFileInfo ? (
                                  <div className="h-10 flex items-center justify-between gap-2 bg-surface border border-line rounded-xl px-3">
                                    <span className="text-xs font-semibold text-ink truncate">
                                      {panFileInfo.name}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        panFileObjRef.current = null;
                                        setPanFileInfo(null);
                                        if (panInputRef.current) panInputRef.current.value = "";
                                      }}
                                      aria-label="Remove PAN file"
                                      className="p-1 text-ink-secondary hover:text-accent-red"
                                    >
                                      <DeleteOutlineIcon sx={{ fontSize: 15 }} />
                                    </button>
                                  </div>
                                ) : (
                                  <label
                                    htmlFor="pan-upload-input"
                                    className="h-10 px-3 rounded-xl bg-surface border border-line text-ink text-xs font-semibold flex items-center justify-center gap-1.5 hover:border-primary transition-colors cursor-pointer"
                                  >
                                    <CloudUploadIcon sx={{ fontSize: 15 }} />
                                    Upload PAN Photo
                                  </label>
                                )}
                              </div>
                            </div>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setShowPanSection(true)}
                            className="text-xs font-semibold text-primary hover:underline"
                          >
                            + Add PAN card (optional)
                          </button>
                        )}

                        {/* Payout Details: Bank Account & Optional UPI */}
                        <div className="pt-3 border-t border-line space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-bold text-ink">
                              Bank Details &amp; Payout <span className="text-accent-red">*</span>
                            </span>
                            <span className="text-[11px] text-ink-secondary">
                              Enter Bank A/C + IFSC or UPI ID
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <input
                              type="text"
                              inputMode="numeric"
                              maxLength={18}
                              value={bankAccount}
                              onChange={(e) =>
                                setBankAccount(e.target.value.replace(/\D/g, ""))
                              }
                              placeholder={
                                existingWorker?.bankLast4
                                  ? `Saved ••••${existingWorker.bankLast4}`
                                  : "Bank Account Number"
                              }
                              className="sm:col-span-2 h-11 px-3.5 text-sm bg-canvas text-ink placeholder:text-ink-secondary border border-line rounded-xl focus:outline-none focus:border-primary font-mono"
                            />
                            <input
                              type="text"
                              maxLength={11}
                              value={ifscCode}
                              onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                              placeholder="IFSC (e.g. SBIN0001234)"
                              className="h-11 px-3.5 text-sm bg-canvas text-ink placeholder:text-ink-secondary border border-line rounded-xl focus:outline-none focus:border-primary font-mono uppercase"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-ink-secondary mb-1">
                              UPI ID (Optional if Bank added)
                            </label>
                            <input
                              type="text"
                              value={upiId}
                              onChange={(e) => setUpiId(e.target.value)}
                              placeholder="e.g. ramesh@oksbi"
                              className="w-full h-11 px-3.5 text-sm bg-canvas text-ink placeholder:text-ink-secondary border border-line rounded-xl focus:outline-none focus:border-primary"
                            />
                          </div>
                        </div>

                        {/* Inline Login / Create Account panel for Step 2 submission */}
                        {!firebaseUser && showInlineAuth && (
                          <div className="p-4 rounded-xl border border-primary/35 bg-primary-tint/40 space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <p className="text-xs font-extrabold text-ink">
                                  Login or Create Account to Send Request
                                </p>
                                <p className="text-[11px] text-ink-secondary">
                                  Your details, Aadhaar &amp; Bank info will be sent to Admin right after login.
                                </p>
                              </div>
                              <div className="inline-flex rounded-xl bg-surface border border-line p-0.5 text-[11px] font-bold">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setInlineAuthMode("signup");
                                    setFormError("");
                                  }}
                                  className={clsx(
                                    "px-2.5 py-1 rounded-lg cursor-pointer",
                                    inlineAuthMode === "signup"
                                      ? "bg-primary-cta text-white"
                                      : "text-ink-secondary hover:text-ink"
                                  )}
                                >
                                  New Account
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setInlineAuthMode("signin");
                                    setFormError("");
                                  }}
                                  className={clsx(
                                    "px-2.5 py-1 rounded-lg cursor-pointer",
                                    inlineAuthMode === "signin"
                                      ? "bg-primary-cta text-white"
                                      : "text-ink-secondary hover:text-ink"
                                  )}
                                >
                                  Existing Account
                                </button>
                              </div>
                            </div>

                            <button
                              type="button"
                              disabled={authBusy || submitting}
                              onClick={handleInlineGoogleLoginAndSubmit}
                              className="w-full h-11 rounded-xl border border-line bg-surface hover:border-primary text-ink font-bold text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                            >
                              <span>G</span>
                              <span>
                                {authBusy ? "Connecting..." : "Continue with Google & Send to Admin"}
                              </span>
                            </button>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              <div className="relative">
                                <EmailIcon
                                  sx={{ fontSize: 16 }}
                                  className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-secondary"
                                />
                                <input
                                  type="email"
                                  value={authEmail}
                                  onChange={(e) => setAuthEmail(e.target.value)}
                                  placeholder="Gmail / Email"
                                  className="w-full h-11 pl-9 pr-3 text-sm bg-canvas text-ink placeholder:text-ink-secondary border border-line rounded-xl focus:outline-none focus:border-primary"
                                />
                              </div>
                              <div className="relative">
                                <LockIcon
                                  sx={{ fontSize: 16 }}
                                  className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-secondary"
                                />
                                <input
                                  type={showAuthPassword ? "text" : "password"}
                                  value={authPassword}
                                  onChange={(e) => setAuthPassword(e.target.value)}
                                  placeholder="Password (min 6 chars)"
                                  className="w-full h-11 pl-9 pr-10 text-sm bg-canvas text-ink placeholder:text-ink-secondary border border-line rounded-xl focus:outline-none focus:border-primary"
                                />
                                <button
                                  type="button"
                                  onClick={() => setShowAuthPassword((v) => !v)}
                                  aria-label="Toggle password visibility"
                                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-secondary hover:text-ink"
                                >
                                  {showAuthPassword ? (
                                    <VisibilityOffIcon sx={{ fontSize: 17 }} />
                                  ) : (
                                    <VisibilityIcon sx={{ fontSize: 17 }} />
                                  )}
                                </button>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <button
                                type="button"
                                disabled={authBusy || submitting}
                                onClick={handleInlineEmailLoginAndSubmit}
                                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary-cta hover:bg-primary-deep text-white font-bold text-xs min-h-[42px] cursor-pointer disabled:opacity-60"
                              >
                                <VerifiedUserIcon sx={{ fontSize: 16 }} />
                                {authBusy || submitting
                                  ? "Submitting..."
                                  : inlineAuthMode === "signup"
                                  ? "Create Account & Send to Admin"
                                  : "Sign In & Send to Admin"}
                              </button>
                              <Link
                                href="/auth?next=/worker/register"
                                onClick={() => saveDraft(2)}
                                className="text-[11px] font-bold text-primary hover:underline"
                              >
                                Use /auth login page →
                              </Link>
                            </div>
                          </div>
                        )}

                        <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              setFormError("");
                              setStep(1);
                            }}
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-line text-xs font-bold text-ink hover:bg-elevated cursor-pointer"
                          >
                            <ArrowBackIcon sx={{ fontSize: 16 }} />
                            Back
                          </button>

                          {!firebaseUser ? (
                            <button
                              type="button"
                              disabled={submitting || authBusy}
                              onClick={handleSubmitApplication}
                              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary-cta hover:bg-primary-deep text-white font-semibold text-sm shadow-xs min-h-[44px] transition-colors cursor-pointer disabled:opacity-60"
                            >
                              <LoginIcon sx={{ fontSize: 18 }} />
                              {showInlineAuth ? "Validate & Check Account" : "Login & Send to Admin"}
                            </button>
                          ) : (
                            <button
                              type="button"
                              onClick={handleSubmitApplication}
                              disabled={submitting}
                              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary-cta hover:bg-primary-deep text-white font-semibold text-sm shadow-xs min-h-[44px] transition-colors cursor-pointer disabled:opacity-60"
                            >
                              <VerifiedUserIcon sx={{ fontSize: 18 }} />
                              {submitting
                                ? "Sending to Admin..."
                                : existingWorker
                                ? "Update Profile"
                                : "Submit to Admin"}
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    {/* ─── STEP 3: Saved Confirmation ─── */}
                    {step === 3 && submittedWorker && (
                      <div className="py-3 text-center space-y-4">
                        <div className="w-14 h-14 rounded-full bg-primary-tint text-primary mx-auto flex items-center justify-center">
                          <CheckCircleIcon sx={{ fontSize: 32 }} />
                        </div>

                        <div>
                          <span
                            className={clsx(
                              "inline-block text-[11px] font-bold uppercase px-3 py-0.5 rounded-full mb-1.5",
                              submittedWorker.kycStatus === "VERIFIED"
                                ? "bg-primary-tint text-primary"
                                : "bg-accent-amber-light text-status-warning border border-[#F4B544]/40"
                            )}
                          >
                            {submittedWorker.kycStatus}
                          </span>
                          <h2 className="font-display text-lg sm:text-xl font-extrabold text-ink">
                            Request Sent to Admin Dashboard
                          </h2>
                          <p className="text-xs text-ink-secondary mt-1">
                            Once an Admin approves your KYC, jobs matching your selected roles will start coming to your Partner Portal.
                          </p>
                        </div>

                        <div className="max-w-md mx-auto bg-elevated/60 border border-line rounded-xl p-3.5 text-left space-y-1.5 text-xs">
                          <div className="flex justify-between">
                            <span className="text-ink-secondary">Partner ID</span>
                            <span className="font-mono font-bold text-primary">
                              {submittedWorker.partnerRef}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-ink-secondary">Name</span>
                            <span className="font-bold text-ink">{submittedWorker.name}</span>
                          </div>
                          <div className="flex justify-between gap-4">
                            <span className="text-ink-secondary">Job Roles</span>
                            <span className="font-bold text-ink text-right">
                              {formatWorkerCategories(submittedWorker, liveTrades)}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-ink-secondary">Areas</span>
                            <span className="font-bold text-ink text-right">
                              {submittedWorker.areas.join(", ")}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-center gap-2.5">
                          <Link
                            href="/worker"
                            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-primary-cta hover:bg-primary-deep text-white font-semibold text-xs shadow-xs min-h-[42px]"
                          >
                            Open Job Portal
                            <ArrowForwardIcon sx={{ fontSize: 15 }} />
                          </Link>
                          <button
                            type="button"
                            onClick={() => setStep(1)}
                            className="px-4 py-2.5 rounded-xl border border-line text-xs font-bold text-ink hover:bg-elevated min-h-[42px]"
                          >
                            Edit Details
                          </button>
                          <Link
                            href="/"
                            className="px-4 py-2.5 rounded-xl border border-line text-xs font-semibold text-ink-secondary hover:text-ink hover:bg-elevated min-h-[42px] inline-flex items-center"
                          >
                            Store Home
                          </Link>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Compact Sidebar: Earnings Calculator */}
            <aside className="lg:col-span-4 space-y-3">
              <div className="bg-surface border-y sm:border border-line sm:rounded-2xl p-4 sm:p-5 sm:shadow-card space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-ink">Earnings Calculator</h2>
                  <span className="text-[11px] font-bold text-primary">
                    {activeTrade.label}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {liveTrades.map((t) => {
                    const active = calcCat === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setCalcCat(t.id)}
                        className={clsx(
                          "px-2.5 py-1.5 rounded-xl border text-[11px] font-semibold flex items-center gap-1.5 transition-colors cursor-pointer",
                          active
                            ? "bg-primary-cta text-white border-primary-cta"
                            : "bg-elevated text-ink border-line hover:border-primary"
                        )}
                      >
                        <TradeIcon category={t.id} size={14} />
                        <span>{t.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-ink-secondary">Jobs / week</span>
                    <span className="font-bold text-primary">{jobsPerWeek}</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={40}
                    step={2}
                    value={jobsPerWeek}
                    onChange={(e) => setJobsPerWeek(Number(e.target.value))}
                    className="w-full accent-[#0F766E] cursor-pointer"
                  />
                </div>

                <div className="bg-primary-tint/70 border border-primary/25 rounded-xl p-3.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-semibold text-primary">Est. Monthly</p>
                    <p className="text-[11px] text-ink-secondary">
                      Avg ₹{activeTrade.ratePerJob}/job
                    </p>
                  </div>
                  <span className="text-2xl font-extrabold text-primary">
                    ₹{monthlyEarning.toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
            </aside>
          </div>
        </section>
      </main>

      {/* Desktop website footer; hidden on mobile app views */}
      <Footer className="hidden md:block" />
    </div>
  );
}
