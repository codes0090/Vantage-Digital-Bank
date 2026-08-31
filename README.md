# Vantage Digital Bank — Full-Stack Demo

A full-stack digital banking demo app (React + Node.js/Express + MongoDB) featuring:

- Two-step secure login (Sign In → OTP-based 2FA)
- Dashboard with account overview, quick transfer & financial wellness hub
- Pay & Transfer with SecurePIN authorization
- Analytics & Goals (income/expense trends, portfolio breakdown, savings goals)
- Statement & History with **live filters** (date range, type, search) and spending breakdown
- **Real PDF & Excel statement export** (downloads actual files from the backend)
- **Beneficiary management** — save, favorite, and remove recipients
- **Recurring payments** — schedule, pause/resume, and cancel auto-payments
- **Notifications centre** — real-time alerts for logins, transfers, and low balance
- **Downloadable transaction receipts** after every transfer
- **Settings** — change password, change SecurePIN, toggle biometrics/2FA
- **Dark mode** — toggleable from the top bar, preference synced to your account
- **Security Centre** — login history / activity log
- **Full Accounts page** — every sub-account (Current, Fixed Deposit, Mutual Fund) with its own transaction history
- **Real between-account transfers** — "Between My Accounts" actually moves money from one of your accounts to another
- **Net worth summary** on the Wealth page, pulled from live account balances

> **Note:** This uses original "Vantage Digital Bank" branding (not affiliated with any real bank). It's a portfolio/demo project — not connected to any real banking network or payment rail.

## Project Structure

```
vantage-bank/
├── server/     Node.js + Express + MongoDB API
└── client/     React + Vite + Tailwind + Recharts frontend
```

## 1. Backend Setup

```bash
cd server
npm install
cp .env.example .env
# edit .env with your MongoDB connection string and a strong JWT_SECRET
npm run seed     # creates a demo user with sample accounts & transactions
npm run dev      # starts API on http://localhost:5000
```

**Demo login (created by the seed script):**
- Username: `sara.ahmed`
- Password: `Password123!`
- SecurePIN: `1234`

You'll need a running MongoDB instance — either locally (`mongodb://127.0.0.1:27017/vantage_bank`) or a free MongoDB Atlas cluster (update `MONGO_URI` in `.env` accordingly).

## 2. Frontend Setup

```bash
cd client
npm install
npm run dev      # starts app on http://localhost:5173
```

Create a `.env` file in `client/` if your API isn't on the default port:
```
VITE_API_URL=http://localhost:5000/api
```

## 3. How the OTP flow works in this demo

Since there's no real SMS gateway wired up, the `/api/auth/login` and `/api/auth/resend-otp` endpoints return a `demoOtp` field so you can test the 2FA screen end-to-end. In a production build, you'd swap this for a real SMS/WhatsApp OTP provider (Twilio, Msg91, etc.) and drop the `demoOtp` field from the response.

## 4. Security notes for going to production

This demo covers the UI/UX and core flows, but a real banking product needs more before going live:
- Real OTP delivery via a licensed SMS/telecom gateway
- Rate limiting & account lockout on repeated failed logins/PIN attempts
- Audit logging of every transaction and login
- HTTPS everywhere + HSTS, CSRF protection, input validation/sanitization on every endpoint
- PCI-DSS / regulatory compliance review if handling real money movement
- Encryption at rest for sensitive fields, and a proper secrets manager for JWT/DB credentials

## Tech Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router, Recharts, Lucide icons
- **Backend:** Node.js, Express, MongoDB (Mongoose), JWT auth, bcrypt
