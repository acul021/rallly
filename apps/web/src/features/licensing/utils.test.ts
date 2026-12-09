// [unlocked] Fork patch test. The unlock workflow runs it after every rebase
// onto an upstream release, so a change upstream that bypasses the patch
// fails here instead of shipping limits again.
import { UNLOCKED_LICENSE_KEY, unlockInstanceLicense } from "./utils";

const storedLicense = {
  licenseKey: "RLYV4-AAAA-BBBB-CCCC-DDDD-00000",
  licenseeName: "Jessie Smith",
  licenseeEmail: "jessie@example.com",
  issuedAt: new Date("2026-01-01T00:00:00Z"),
  expiresAt: new Date("2026-02-01T00:00:00Z"),
  type: "PLUS" as const,
  whiteLabelAddon: false,
};

describe("unlockInstanceLicense", () => {
  it("returns unlimited seats when no license is stored", () => {
    const license = unlockInstanceLicense(null, { whiteLabel: false });

    expect(license.seats).toBe(Number.POSITIVE_INFINITY);
    expect(license.type).toBe("ENTERPRISE");
    expect(license.licenseKey).toBe(UNLOCKED_LICENSE_KEY);
    expect(license.issuedAt).toBeNull();
  });

  it("lifts the seat limit and expiry of a stored license", () => {
    const license = unlockInstanceLicense(storedLicense, { whiteLabel: false });

    expect(license.seats).toBe(Number.POSITIVE_INFINITY);
    expect(license.expiresAt).toBeNull();
    expect(license.licenseKey).toBe(storedLicense.licenseKey);
  });

  it("keeps white label off unless asked for", () => {
    expect(
      unlockInstanceLicense(null, { whiteLabel: false }).whiteLabelAddon,
    ).toBe(false);
    expect(
      unlockInstanceLicense(null, { whiteLabel: true }).whiteLabelAddon,
    ).toBe(true);
  });

  it("keeps a white label addon the stored license already has", () => {
    const license = unlockInstanceLicense(
      { ...storedLicense, whiteLabelAddon: true },
      { whiteLabel: false },
    );

    expect(license.whiteLabelAddon).toBe(true);
  });
});
