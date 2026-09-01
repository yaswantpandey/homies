import { initializeApp, getApps, cert, App } from "firebase-admin/app";
import { getFirestore, Firestore } from "firebase-admin/firestore";
import { getAuth, Auth } from "firebase-admin/auth";

// ─── Firebase Admin SDK (Server-Side Only) ────────────────────────────────────
// Used in Next.js API routes to securely access Firestore and verify ID tokens.
// Service account key is stored in FIREBASE_SERVICE_ACCOUNT env var as JSON string.

let adminApp: App | null = null;
let db: Firestore | null = null;
let adminAuth: Auth | null = null;

export function isFirestoreConfigured(): boolean {
  return !!process.env.FIREBASE_SERVICE_ACCOUNT;
}

function getAdminApp(): App | null {
  if (adminApp) return adminApp;

  if (getApps().length > 0) {
    adminApp = getApps()[0];
    return adminApp;
  }

  const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT;

  if (serviceAccountJson) {
    try {
      const serviceAccount = JSON.parse(serviceAccountJson);
      adminApp = initializeApp({
        credential: cert(serviceAccount),
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
      });
      return adminApp;
    } catch (e) {
      console.warn("[Firebase Admin] Failed to parse FIREBASE_SERVICE_ACCOUNT JSON.");
      return null;
    }
  }

  // Without a service account, initialize only if explicitly configured
  return null;
}

export function getAdminDb(): Firestore | null {
  if (db) return db;
  const app = getAdminApp();
  if (app) {
    db = getFirestore(app);
    return db;
  }
  return null;
}

export function getAdminAuth(): Auth | null {
  if (adminAuth) return adminAuth;
  const app = getAdminApp();
  if (app) {
    adminAuth = getAuth(app);
    return adminAuth;
  }
  return null;
}

// Helper: Verify Firebase ID token from Authorization header
export async function verifyToken(authHeader?: string | null): Promise<string | null> {
  if (!authHeader?.startsWith("Bearer ")) return null;
  const token = authHeader.slice(7);
  const auth = getAdminAuth();
  if (!auth) return null;
  try {
    const decoded = await auth.verifyIdToken(token);
    return decoded.uid;
  } catch {
    return null;
  }
}
