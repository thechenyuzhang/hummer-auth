# Hummer Auth · What does signing out actually revoke?

Two apps can share a sign-in service and still need separate sessions. Hummer checks the user with Firebase and the requesting application against its own registry. The subtle part comes at logout. Removing browser cookies leaves a renewal path open unless the client also supplies the refresh token for revocation.

## Follow a fictional client

```text
Client app                    Hummer Auth                       Services
   │                              │                                │
   ├─ Firebase ID token + appId ─►├─ verify identity ──────────────► Firebase
   │                              ├─ check app and store hash ────► MySQL
   ◄─ access + refresh tokens ────┤
   │                              │
   ├─ logout + refresh token ────►├─ revoke matching record ──────► MySQL
   ◄─ clear session cookies ──────┘
```

| Purpose | Lifetime | Enforcement |
| --- | --- | --- |
| Read the signed-in user | 15 minutes | [Request context](server/_core/context.ts) accepts an access token from the bearer header or session cookie and loads the user. `auth.me` returns the user or `null`. |
| Renew access | 30 days | [Auth router](server/routers/auth-router.ts) checks the refresh token and its stored hash before issuing another access token. `auth.logout` revokes the supplied refresh token. |

The [session tests](server/_core/jwt.test.ts) check that exchanging the roles of the two tokens fails. They run without Firebase, Stripe or MySQL. The client UI, registration of each application and end-to-end provider checks are separate integration work.

Stripe subscription state lives alongside identity in this Express service. A successful sign-in alone says nothing about payment status.

<details>
<summary>Local development and test commands</summary>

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

</details>

<details>
<summary>Register a client and inspect the API and Stripe webhook</summary>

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

</details>

## License

MIT, as declared in [package.json](package.json).
