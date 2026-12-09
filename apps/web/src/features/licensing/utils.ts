import { customAlphabet } from "nanoid";

/**
 * Calculate a checksum for a string
 * @param str The string to calculate the checksum for
 * @returns The checksum
 */
export function calculateChecksum(str: string): string {
  // Simple checksum: sum char codes, mod 100000, base36
  let sum = 0;
  for (let i = 0; i < str.length; i++) {
    sum += str.charCodeAt(i);
  }
  return (sum % 100000).toString(36).toUpperCase().padStart(5, "0");
}

export function checkLicenseKey(key: string): boolean {
  const parts = key.split("-");
  if (parts.length !== 6) return false;
  const checksum = parts[5];
  const licenseBody = parts.slice(0, 5).join("-");
  return calculateChecksum(licenseBody) === checksum;
}

const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const generate = customAlphabet(alphabet, 4);

/**
 * Generate user friendly licenses
 * eg. RLYV4-ABCD-1234-ABCD-1234-XXXX
 */
export const generateLicenseKey = ({ version }: { version?: number }) => {
  let license = `RLYV${version ?? "X"}-`;
  for (let i = 0; i < 4; i++) {
    license += generate();
    if (i < 3) {
      license += "-";
    }
  }
  const checksum = calculateChecksum(license);
  return `${license}-${checksum}`;
};

/**
 * [unlocked] Fork patch, not upstream code. See UNLOCKED.md at the repo root.
 *
 * A self-hosted instance needs no license key: every seat limit is lifted.
 * White label stays opt-in through UNLOCK_WHITE_LABEL, because turning it on
 * takes per-space branding away from spaces.
 */
export const UNLOCKED_LICENSE_KEY = "UNLOCKED";

export function unlockInstanceLicense(
  license: {
    licenseKey: string;
    licenseeName: string | null;
    licenseeEmail: string | null;
    issuedAt: Date;
    expiresAt: Date | null;
    type: "PLUS" | "ORGANIZATION" | "ENTERPRISE";
    whiteLabelAddon: boolean;
  } | null,
  { whiteLabel }: { whiteLabel: boolean },
) {
  return {
    licenseKey: license?.licenseKey ?? UNLOCKED_LICENSE_KEY,
    licenseeName: license?.licenseeName ?? null,
    licenseeEmail: license?.licenseeEmail ?? null,
    issuedAt: license?.issuedAt ?? null,
    expiresAt: null,
    seats: Number.POSITIVE_INFINITY,
    type: "ENTERPRISE" as const,
    whiteLabelAddon: whiteLabel || (license?.whiteLabelAddon ?? false),
  };
}
