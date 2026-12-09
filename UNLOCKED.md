# Rallly, unlocked

This repository is a modified version of [Rallly](https://github.com/lukevella/rallly). Rallly is licensed under the GNU Affero General Public License v3.0 (see [LICENSE](LICENSE)). This modified version is published under the same license. Copyright of the original work stays with its authors.

Modified by Luca Biemelt, first on 2026-12-09. Each release tag `unlocked-vX.Y.Z` records when the patch was applied to upstream release `vX.Y.Z`.

## What the patch changes

Self-hosted Rallly limits an instance to one seat per space unless it holds a license key bought from the Rallly cloud. A key sets a seat count (5, 50, or at most 100) and optionally enables the white label add-on.

The patch removes those limits on self-hosted instances:

- `loadInstanceLicense` (`apps/web/src/features/licensing/data.ts`) reports unlimited seats and no expiry, whether or not a key is stored. The logic lives in `unlockInstanceLicense` in `features/licensing/utils.ts`.
- `getTotalSeatsForSpace` (`apps/web/src/features/space/data.ts`) reads seats from `loadInstanceLicense` instead of its own table with a cap of 100.
- The license page in the control panel shows "-" as the purchase date when no key is stored.
- White label is off by default. Set `UNLOCK_WHITE_LABEL=true` to turn it on. The admin can then brand the whole instance (name, logo, colors, attribution) in the control panel, and spaces can no longer set their own branding.

Cloud-hosted behavior (Stripe billing) is unchanged. Every changed line is marked with an `[unlocked]` comment.

## How it stays current

`.github/workflows/unlock-release.yml` checks the upstream repository every six hours. When a new release appears, it rebases the patch commits onto the release tag, runs type checking, Biome, the feature structure check, the unit tests and `.github/unlock/check-license-consumers.sh`, then publishes:

- `main`: the upstream release plus the patch commits. This branch is force-updated on every release.
- tag `unlocked-vX.Y.Z` and a GitHub release with `rallly-unlocked-vX.Y.Z.patch`, the full diff against upstream.

If the patch conflicts or a check fails, nothing is pushed and the workflow opens an issue.

Each `unlocked-vX.Y.Z` tag triggers `.github/workflows/unlock-image.yml`, which builds the container image from that tag for amd64 and arm64:

```
docker pull ghcr.io/acul021/rallly:4.17.2
```

The image tag is the plain upstream version. The newest release also moves `4.17`, `4` and `latest`. The image runs like the upstream image, so the [self-hosting docs](https://support.rallly.co/self-hosting) apply; add `UNLOCK_WHITE_LABEL=true` to its environment for white label.

`check-license-consumers.sh` fails when upstream adds a file that reads license data directly. Such a file could bring a limit back without any test noticing. Read it, patch it if needed, and update `.github/unlock/license-consumers.txt`.

## Running it as a service

The AGPL (section 13) requires anyone who runs a modified version as a network service to offer its users the corresponding source code. If you deploy this version, link to this repository or to the release you run, for example in your instance's footer or legal notice. This matters more with white label on, because it hides the Rallly attribution.

"Rallly" is the upstream project's name. This repository uses it only to say what the code is based on.
