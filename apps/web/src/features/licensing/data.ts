import "server-only";

import { prisma } from "@rallly/database";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import {
  DEFAULT_SEAT_LIMIT,
  INSTANCE_LICENSE_TAG,
} from "@/features/licensing/constants";
import { unlockInstanceLicense } from "@/features/licensing/utils";
import { isSelfHosted } from "@/lib/constants";

export function getInstanceLicense() {
  return prisma.instanceLicense.findFirst({
    orderBy: {
      id: "asc",
    },
  });
}

export const cached_getInstanceLicense = unstable_cache(
  getInstanceLicense,
  [],
  {
    tags: [INSTANCE_LICENSE_TAG],
  },
);

export const loadInstanceLicense = cache(async () => {
  if (!isSelfHosted) {
    return null;
  }

  const license = await cached_getInstanceLicense();

  // [unlocked] Fork patch: no seat limits, white label via UNLOCK_WHITE_LABEL
  return unlockInstanceLicense(license, {
    whiteLabel: process.env.UNLOCK_WHITE_LABEL === "true",
  });
});

export const getUserLimit = async () => {
  if (!isSelfHosted) {
    return Number.POSITIVE_INFINITY;
  }

  const license = await loadInstanceLicense();

  if (!license) {
    return DEFAULT_SEAT_LIMIT;
  }

  return license.seats;
};

export const getWhiteLabelAddon = async () => {
  const license = await loadInstanceLicense();
  return license?.whiteLabelAddon ?? false;
};
