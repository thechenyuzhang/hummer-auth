export const ENV = {
  port: parseInt(process.env.PORT || "4000"),
  isProduction: process.env.NODE_ENV === "production",

  databaseUrl: process.env.DATABASE_URL ?? "",

  jwtSecret: process.env.JWT_SECRET ?? "",
  jwtAccessTokenExpiresIn: "15m",
  jwtRefreshTokenExpiresIn: "30d",

  firebaseProjectId: process.env.FIREBASE_PROJECT_ID ?? "",
  firebaseClientEmail: process.env.FIREBASE_CLIENT_EMAIL ?? "",
  firebasePrivateKey: (process.env.FIREBASE_PRIVATE_KEY ?? "").replace(
    /\\n/g,
    "\n"
  ),

  stripeSecretKey: process.env.STRIPE_SECRET_KEY ?? "",
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET ?? "",
  stripePriceIdPro: process.env.STRIPE_PRICE_ID_PRO ?? "",

  adminFirebaseUid: process.env.ADMIN_FIREBASE_UID ?? "",
};
