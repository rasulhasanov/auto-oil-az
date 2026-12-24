import { describe, expect, it } from "vitest";
import {
  createAdminSessionToken,
  safeEqualString,
  verifyAdminCredentials,
  verifyAdminSessionToken,
} from "./admin-session";

describe("admin-session", () => {
  it("performs constant-time string comparisons safely", () => {
    expect(safeEqualString("autooil", "autooil")).toBe(true);
    expect(safeEqualString("autooil", "autooil2")).toBe(false);
    expect(safeEqualString("", "nonempty")).toBe(false);
  });

  it("creates and verifies a valid session token round-trip", () => {
    const now = 1_700_000_000_000;
    const token = createAdminSessionToken("admin", now);
    const verified = verifyAdminSessionToken(token, now + 1000);
    expect(verified).not.toBeNull();
    expect(verified?.username).toBe("admin");
  });

  it("rejects tampered payload and tampered signature", () => {
    const now = 1_700_000_000_000;
    const token = createAdminSessionToken("admin", now);
    const [payload, sig] = token.split(".");
    const forgedPayload = Buffer.from(
      JSON.stringify({ username: "superadmin", exp: now + 999999 }),
      "utf8",
    ).toString("base64url");

    expect(verifyAdminSessionToken(`${forgedPayload}.${sig}`, now)).toBeNull();
    expect(verifyAdminSessionToken(`${payload}.invalidsig`, now)).toBeNull();
    expect(verifyAdminSessionToken("malformed-token", now)).toBeNull();
  });

  it("rejects expired session tokens", () => {
    const now = 1_700_000_000_000;
    const token = createAdminSessionToken("admin", now);
    const thirteenHoursLater = now + 13 * 60 * 60 * 1000;
    expect(verifyAdminSessionToken(token, thirteenHoursLater)).toBeNull();
  });

  it("verifies dev default credentials outside production", () => {
    expect(verifyAdminCredentials("admin", "autooil-local-admin")).toBe(true);
    expect(verifyAdminCredentials("admin", "wrong-password")).toBe(false);
    expect(verifyAdminCredentials("other", "autooil-local-admin")).toBe(false);
  });
});
