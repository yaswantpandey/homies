// Local Android + web integration environment. Run with Node 24 from apps/web.
const { randomBytes } = require("node:crypto");
const { spawn } = require("node:child_process");
const { resolve } = require("node:path");
const { SERVICES } = require("../../lib/constants.ts");

const projectId = "demo-homies";
Object.assign(process.env, {
  FIREBASE_AUTH_EMULATOR_HOST: "127.0.0.1:9099",
  FIRESTORE_EMULATOR_HOST: "127.0.0.1:8085",
  GCLOUD_PROJECT: projectId,
  NEXT_PUBLIC_FIREBASE_PROJECT_ID: projectId,
  NEXT_PUBLIC_FIREBASE_API_KEY: "demo-local-only",
  NEXT_PUBLIC_FIREBASE_APP_ID: "demo-app",
  NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN: "localhost",
  NEXT_PUBLIC_ADMIN_EMULATOR: "true",
});

async function start() {
  const app = require("firebase-admin/app").initializeApp({ projectId });
  const auth = require("firebase-admin/auth").getAuth(app);
  const db = require("firebase-admin/firestore").getFirestore(app);
  const batch = db.batch();
  for (const { id, ...service } of SERVICES) {
    batch.set(db.collection("services").doc(id), service);
  }
  await batch.commit();
  for (const role of ["customer", "admin"]) {
    const email = role + "@example.test";
    const password = randomBytes(12).toString("hex");
    const uid = "homies-test-" + role;
    try {
      await auth.createUser({ uid, email, password });
    } catch (err) {
      if (err.code !== "auth/uid-already-exists" && err.code !== "auth/email-already-exists") throw err;
      console.log(email, "already exists. Its local password is unchanged.");
      continue;
    }
    if (role === "admin") await auth.setCustomUserClaims(uid, { admin: true });
    console.log("Local test login", email, password);
  }
  await db.terminate();
  const server = spawn(process.execPath, [require.resolve("next/dist/bin/next"), "dev", "-H", "127.0.0.1", "-p", "3001"], {
    stdio: "inherit", cwd: resolve(__dirname, "../.."),
  });
  server.on("exit", code => process.exit(code ?? 1));
}
start().catch(err => { console.error(err.message); process.exit(1); });
