import cors from "cors";
import * as db from "../db.ts";

export function createDynamicCors() {
  return cors({
    origin: async (origin, callback) => {
      if (!origin) return callback(null, true);

      let allowedOrigins: string[];
      try {
        allowedOrigins = await db.getAllAllowedOrigins();
      } catch {
        return callback(new Error("Unable to load allowed origins"));
      }
      if (!allowedOrigins.includes(origin)) {
        return callback(new Error("Origin not allowed by CORS"));
      }
      callback(null, true);
    },
    credentials: true,
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  });
}
