# Backend and access control

The versioned API lives under `/api/v1`. It is server-only and does not add or require a client UI.

## First administrator

Set `ADMIN_SETUP_TOKEN` to a random value, run the database migration/seed, and call:

```bash
curl -X POST "$APP_URL/api/v1/auth/setup-admin" \
  -H 'content-type: application/json' \
  -d '{"setupToken":"…","firstName":"…","lastName":"…","phone":"021…","nationalId":"…","birthDate":"1990-01-01","username":"admin","password":"a-long-password","passwordConfirmation":"a-long-password"}'
```

The endpoint is one-time, requires the setup token, validates Iranian phone/national ID formats, and never returns or logs password data. No default administrator is seeded.

## Authentication

`/api/v1/auth/login` creates an opaque, hashed database session in the `azin_session` HttpOnly cookie. Sessions expire after eight hours, can be refreshed, and are revoked when a user is disabled or logs out. Passwords are bcrypt-hashed. Login attempts are rate limited per IP and identifier.

## Roles

The seed creates `SystemAdmin`, `Seller`, and `ContentManager` roles and their permissions. Sellers and content managers can only submit revisions; they cannot publish directly. All authorization checks run on the server.

## Approval workflow

Product and content changes create `ProductRevision`/`ContentRevision` plus an `ApprovalRequest`. Only an authorized system administrator can approve or reject. Approval applies the revision in a transaction, writes `ApprovalHistory`, `AuditLog`, `ProductPriceHistory` where relevant, and creates a notification for the requester. Public APIs only return published products and verified specifications.

## Migration and seed

```bash
cd apps/web
npm run db:generate
npm run db:push
npm run db:seed
```

`openapi.yaml` contains the endpoint inventory and cookie security scheme. All versioned API responses use `{ success, data, requestId }`; errors use `{ success, message, errorCode, errors, requestId }`.
