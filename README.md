# Hummer Auth · One sign-in service for several client apps

A client signs in through Firebase. Hummer verifies the identity, looks up
the registered application and issues a short-lived session for its own
API. This keeps Firebase verification and Stripe subscription state in
one Express service. Client applications still need their own user
interface and a registered application ID.

## Trace one session

1. A client sends a Firebase ID token and `appId` to `auth.login`. The
   [auth router](server/routers/auth-router.ts) checks that the app is
   active, upserts the user and stores a hash of the refresh token.
2. An access token lasts 15 minutes. The [request context](server/_core/context.ts)
   reads a bearer token or session cookie and loads the user from MySQL.
   `auth.me` returns that user or `null`.
3. The client can send the 30-day refresh token to `auth.refresh` to get
   another access token. On logout, pass the refresh token explicitly to
   revoke its database record. Clearing cookies alone does not revoke it.

The two kinds of token serve different purposes. The [session test](server/_core/jwt.test.ts)
checks both valid pairings and rejects a token used in the other role.
It needs no database, Firebase project or Stripe account.

## Local development

Use Node.js 20+ and pnpm 10+. Start with the offline checks.

```sh
pnpm install --frozen-lockfile
pnpm run check
pnpm run test
```

For a development server, copy [.env.example](.env.example) to `.env`
and configure a disposable MySQL database and development providers.
Replace placeholder values. Set `JWT_SECRET` to a private random value of
at least 32 bytes. Keep Firebase Admin credentials and Stripe test secrets
on the server.

```sh
pnpm run db:push
pnpm run seed
pnpm run dev
```

The first command generates and applies Drizzle migrations. The second
registers [the example client](server/seed.ts). A response of
`{"status":"ok"}` from `GET http://localhost:4000/health` checks server
availability only. `pnpm run build` bundles the server with esbuild and
`pnpm run start` starts that build.

## Integration map

| Interface | Use |
| --- | --- |
| `/api/trpc` | [Auth, subscription and app routers](server/routers.ts) |
| `apps.register` and `apps.list` | Admin operations. Register a name, app ID, allowed origins and redirect URLs. |
| `subscription.status` | Read the signed-in user's stored subscription state. |
| `subscription.createCheckout` and `subscription.createPortal` | Initiate Stripe sessions. Use test mode for integration work. |
| `POST /api/stripe/webhook` | [Signature verification](server/webhooks/stripe-webhook.ts) requires the raw request body before JSON parsing. |

For a new client, register its exact origin and enable Google sign-in in
the intended Firebase project. Check the [database schema](drizzle/schema.ts)
before changing the integration. Local token tests do not establish
provider connectivity, successful payments or webhook delivery.

## License

MIT, as declared in [package.json](package.json).
