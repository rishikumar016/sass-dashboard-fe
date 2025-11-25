## SDK Generation

This folder contains the automation that turns the backend OpenAPI spec into
the typed API client consumed by the frontend.

### Prerequisites
- Ensure the backend has produced `../varaha-erp/docs/swagger.json`.
- Install dependencies once via `pnpm install` in the repo root.

### One-liner (preferred)
From `varaha-erp-fe`, run:

```
pnpm generate:sdk
```

This script executes the configuration in `script/index.ts`, writing the
generated client to `varaha-erp-fe/client`.

### Direct invocation
If you need to tweak the script or run it outside of the package script, use:

```
node ./script/index.ts
```

### What the script does
- Calls `@hey-api/openapi-ts` with the swagger input.
- Generates Axios-based request helpers plus TanStack Query hooks (with tag and
  infinite query key support) and Zod schemas for validation.
- Logs success or exits with a non-zero status if generation fails, so CI can
  detect issues with the spec.

### Troubleshooting tips
- Regenerate the swagger file if fields are missing.
- Delete the `client` folder before re-running if stale types remain.

