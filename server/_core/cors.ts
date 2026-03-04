import cors from "cors";
import * as db from "../db.ts";

export function createDynamicCors() {
  return cors({
    origin: async (origin, callback) => {
      if (!origin) return callback(null, true);

      const allowedOrigins = await db.getAllAllowedOrigins();
      if (allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`Origin ${origin} not allowed by CORS`));
      }
    },
    credentials: true,
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  });
}
