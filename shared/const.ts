export const COOKIE_NAME = "hummer_access";
export const REFRESH_COOKIE_NAME = "hummer_refresh";
export const ONE_YEAR_MS = 1000 * 60 * 60 * 24 * 365;
export const UNAUTHED_ERR_MSG = "Please login (10001)";
export const NOT_ADMIN_ERR_MSG = "You do not have required permission (10002)";

export const SUBSCRIPTION_PLANS = {
  FREE: "free",
  PRO: "pro",
} as const;
