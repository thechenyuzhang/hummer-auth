# Setup Tasks for Chenyu

These are the external services you need to configure before hummer-auth can run. Each section tells you exactly what to do and what values to copy into your `.env` file.

---

## 1. AWS RDS MySQL

- [ ] Go to [AWS RDS Console](https://console.aws.amazon.com/rds/)
- [ ] Click "Create database"
- [ ] Settings:
  - Engine: **MySQL**
  - Template: **Free tier**
  - Instance: `db.t4g.micro`
  - Storage: 20 GB with **auto-scaling enabled**
  - DB name: `hummer_auth`
  - Set a master username and password
  - **Public access: Yes** (for local development; restrict later)
  - Security group: allow inbound on port **3306** from your IP
- [ ] Once created, copy the endpoint URL
- [ ] Fill in `.env`:
  ```
  DATABASE_URL=mysql://masteruser:yourpassword@your-rds-endpoint.amazonaws.com:3306/hummer_auth
  ```

---

## 2. Firebase Project

- [ ] Go to [Firebase Console](https://console.firebase.google.com/)
- [ ] Create a new project (e.g. "hummer-auth")
- [ ] Go to **Authentication** → **Sign-in method** → Enable **Google**
- [ ] Go to **Project Settings** → **General** → Copy:
  - `FIREBASE_PROJECT_ID` (the Project ID)
- [ ] Go to **Project Settings** → **Service Accounts** → Click **"Generate new private key"**
- [ ] Open the downloaded JSON and copy:
  - `client_email` → `FIREBASE_CLIENT_EMAIL`
  - `private_key` → `FIREBASE_PRIVATE_KEY` (wrap in double quotes in .env)
- [ ] Also note the **Web API Key** and **Auth Domain** from Project Settings → General (you'll need these for the frontend later)
- [ ] Fill in `.env`:
  ```
  FIREBASE_PROJECT_ID=your-project-id
  FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxx@your-project.iam.gserviceaccount.com
  FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
  ```

---

## 3. Stripe Account

- [ ] Create an account at [stripe.com](https://stripe.com) (if you don't have one)
- [ ] Go to [API Keys](https://dashboard.stripe.com/test/apikeys):
  - Copy the **Secret key** → `STRIPE_SECRET_KEY`
- [ ] Go to **Products** → **Add product**:
  - Name: e.g. "Hummer Pro"
  - Add a recurring price (e.g. $9.99/month)
  - Copy the **Price ID** (starts with `price_`) → `STRIPE_PRICE_ID_PRO`
- [ ] Go to **Developers** → **Webhooks** → **Add endpoint**:
  - URL: `https://your-deployed-url/api/stripe/webhook` (skip for now if developing locally; use [Stripe CLI](https://stripe.com/docs/stripe-cli) for local testing)
  - Events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`
  - Copy the **Signing secret** → `STRIPE_WEBHOOK_SECRET`
- [ ] Fill in `.env`:
  ```
  STRIPE_SECRET_KEY=sk_test_...
  STRIPE_WEBHOOK_SECRET=whsec_...
  STRIPE_PRICE_ID_PRO=price_...
  ```

---

## 4. Final `.env` Values

- [ ] Generate a random JWT secret (run in terminal: `openssl rand -hex 32`) → `JWT_SECRET`
- [ ] `ADMIN_FIREBASE_UID` — leave blank for now; fill in after your first Google login (you'll see your UID in the `users` table)
- [ ] `PORT=4000`

---

## 5. Verify

Once all values are filled in:

```bash
cd ~/github.com/hummer-auth
pnpm run db:push    # creates the database tables
pnpm run dev        # starts the server
curl http://localhost:4000/health   # should return {"status":"ok"}
```
