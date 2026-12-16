# Dependency maintenance

Use the declared pnpm and lockfile, private empty stores, strict peer checking,
script-suppressed resolution/frozen installs, and an isolated sibling worktree.
Do not change trusted-build permissions or release-age exclusions.

## December 16, 2026 compatibility migrations

- TypeScript 6.0.3 is the highest stable compiler accepted by current
  typescript-eslint 8.76.0 (`>=4.8.4 <6.1.0`). Re-query peers daily and advance
  when supported. Declaration builds now explicitly use `rootDir: ./src`,
  preserving the existing package declaration paths under `types/`.
- MSW 3 uses `onUnhandledFrame({ frame, defaults })`, not `onUnhandledRequest`.
  The test interceptor bypasses only loopback HTTP fixtures and rejects external
  HTTP requests and unhandled non-HTTP frames. The canonical unmatched-request
  regression failed with a real DNS attempt before this migration and passes
  after it. There is no browser worker/startup surface in this server-only test
  integration, so no unrelated browser worker is generated.
- ESLint 10's caught-error rule must not cause raw image decoder exceptions to
  leak private upload paths/details. `InvalidReferenceImageError` preserves the
  public TypeError/message contract while deliberately accepting no cause or
  ErrorOptions. The explicit constructor is security-relevant: an implicit
  subclass constructor would forward extra arguments and retain a supplied cause.
  Its regression guards against that unsafe automatic simplification.
- Biome formatter changes to source, tests, documentation and workspace YAML are
  formatting only. Inspect the complete diff; no policy exemptions are added.

Run `pnpm peers check`, `pnpm lint`, `pnpm typecheck`, `pnpm test` (which includes
both declaration/browser/server build surfaces and MSW integration tests), and
`node --test scripts/check-release-version.node-test.mjs`. Tests require a
private network namespace with loopback enabled and external egress unavailable.
Never load production credentials or call a real image provider. Outputs must
stay in the candidate; publishing, tagging and production activation remain
separately authorized.
