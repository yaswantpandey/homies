import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

// ─── Firebase Config ──────────────────────────────────────────────────────────
// Fill these in your .env.local file after creating a Firebase project at:
// https://console.firebase.google.com
// Authentication → Sign-in method → Google → Enable
const firebaseConfig = {
  apiKey:            process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyDummyKeyForLocalDevelopment",
  authDomain:        process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "localhost",
  projectId:         process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "homies-local",
  storageBucket:     process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "",
  appId:             process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "",
};

// Prevent duplicate initialization during Next.js hot reload
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Request user's name, email, and profile photo
googleProvider.addScope("profile");
googleProvider.addScope("email");

// Always show account picker even if user is already logged in
googleProvider.setCustomParameters({ prompt: "select_account" });
