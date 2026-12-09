#!/usr/bin/env bash
# [unlocked] Fails when the set of files that read license data changes.
#
# The unlock patch works by making loadInstanceLicense report unlimited seats.
# A new upstream file that reads the license table or a seat constant directly
# would bypass the patch and bring a limit back without any test noticing.
# When this check fails, read the new file, patch it if it enforces a limit,
# then update license-consumers.txt.
set -euo pipefail

cd "$(git rev-parse --show-toplevel)"

pattern='getInstanceLicense|instanceLicense|InstanceLicense|DEFAULT_SEAT_LIMIT|getWhiteLabelAddon|getUserLimit|licenseType|MAX_SEAT_LIMIT'
expected=.github/unlock/license-consumers.txt

# git grep searches tracked files only, so generated code (the Prisma client
# after db:generate), node_modules and build output never show up here.
actual=$(git grep -lE "$pattern" -- \
  'apps/web/src/*.ts' 'apps/web/src/*.tsx' 'packages/*.ts' 'packages/*.tsx' \
  ':(exclude)*.test.ts' | sort)

if ! diff -u "$expected" <(echo "$actual"); then
  echo
  echo "The files reading license data changed (diff above, + is new)."
  echo "Check whether a new file enforces a limit, then update $expected."
  exit 1
fi

echo "License consumers unchanged."
