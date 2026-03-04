# hummer-auth

Centralized authentication and billing microservice for all Hummer projects. Uses Firebase Auth (Google social login) as the identity provider and Stripe for payments. Issues its own JWTs so downstream apps never depend on Firebase directly.

## Auth Flow

1. Client app uses Firebase JS SDK to sign in with Google
2. Client sends the Firebase ID token to `auth.login` on this service
3. This service verifies the token with Firebase Admin SDK, upserts the user, and returns its own JWT pair (access + refresh tokens)
4. Client uses the access token for API calls; calls `auth.refresh` when it expires

## API Endpoints

| Endpoint | Auth | Description |
|---|---|---|
| `auth.login` | public | Firebase ID token → hummer JWT pair |
| `auth.refresh` | public | Refresh token → new access token |
| `auth.logout` | protected | Revoke refresh token, clear cookies |
| `auth.me` | public | Return current user or null |
| `subscription.status` | protected | Get subscription info |
| `subscription.createCheckout` | protected | Create Stripe Checkout session |
| `subscription.createPortal` | protected | Create Stripe Billing Portal session |
| `apps.register` | admin | Register a new client app |
| `apps.list` | admin | List all registered apps |
| `POST /api/stripe/webhook` | Stripe signature | Handle Stripe webhook events |

## Prerequisites

- [Node.js](https://nodejs.org/) (v20+)
- [pnpm](https://pnpm.io/) (v10+)
- MySQL database
- Firebase project with Authentication enabled (Google provider)
- Stripe account

## Environment Variables

Copy `.env.example` to `.env` and fill in the values:

```bash
cp .env.example .env
```

See `.env.example` for all required variables.

## Getting Started

```bash
# Install dependencies
pnpm install

# Apply database migrations
pnpm run db:push

# Start the development server
pnpm run dev
```

The server runs at `http://localhost:4000` by default.

## Scripts

| Command | Description |
|---|---|
| `pnpm run dev` | Start dev server with hot reload |
| `pnpm run build` | Build for production (esbuild) |
| `pnpm run start` | Run the production build |
| `pnpm run test` | Run tests (Vitest) |
| `pnpm run check` | Type-check with TypeScript |
| `pnpm run db:push` | Generate and apply database migrations |

## Integrating a New Hummer App

1. Register the app via the `apps.register` admin endpoint with its `appId`, `allowedOrigins`, and `redirectUrls`
2. In the client app, use Firebase JS SDK for Google sign-in
3. Send the Firebase ID token to this service's `auth.login` endpoint
4. Use the returned access token for authenticated requests

## Tech Stack

Express, tRPC, Drizzle ORM, MySQL, Firebase Admin SDK, Stripe, jose (JWT), TypeScript

## License

MIT
