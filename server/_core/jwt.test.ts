import { randomBytes } from "node:crypto";
import { expect, it, vi } from "vitest";

it("keeps session and renewal tokens in their respective roles", async () => {
  vi.stubEnv("JWT_SECRET", randomBytes(32).toString("hex"));
  try {
    const jwt = await import("./jwt.ts");
    const user = { sub: "1", firebaseUid: "test-id", email: "", role: "user" };
    const access = await jwt.signAccessToken(user);
    const refresh = await jwt.signRefreshToken(1, "demo");
    expect(await jwt.verifyAccessToken(access)).toEqual(user);
    expect(await jwt.verifyRefreshTokenJwt(refresh)).toEqual({ sub: "1", appId: "demo" });
    expect(await jwt.verifyAccessToken(refresh)).toBeNull();
    expect(await jwt.verifyRefreshTokenJwt(access)).toBeNull();
  } finally {
    vi.unstubAllEnvs();
    vi.resetModules();
  }
});
