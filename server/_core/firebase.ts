import { cert, initializeApp, getApps } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { ENV } from "./env.ts";

let _firebaseAuth: ReturnType<typeof getAuth> | null = null;

function getFirebaseAuth() {
  if (!_firebaseAuth) {
    if (getApps().length === 0) {
      initializeApp({
        credential: cert({
          projectId: ENV.firebaseProjectId,
          clientEmail: ENV.firebaseClientEmail,
          privateKey: ENV.firebasePrivateKey,
        }),
      });
    }
    _firebaseAuth = getAuth();
  }
  return _firebaseAuth;
}

export async function verifyFirebaseIdToken(idToken: string) {
  const auth = getFirebaseAuth();
  return auth.verifyIdToken(idToken);
}
