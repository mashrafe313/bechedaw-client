# Bechedaw.com — Community Buy & Sell Marketplace for Pre-Owned Goods

**Live site:** https://bechedaw-client-professionals8.vercel.app
**Server repository:** https://github.com/mashrafe313/bechedaw-server

Bechedaw.com is a full-stack, role-based community marketplace where verified
sellers list pre-owned products and buyers discover, purchase and review them
with secure SSLCommerz payments, moderated listings, admin oversight and an
AI-powered shopping assistant.

## Key Features

- **Three roles with RBAC** — Admin, Seller (admin-approved) and User/Buyer,
  each with a dedicated dashboard, sidebar navigation and permissions.
- **Verified seller system** — register as a seller or apply via Become a
  Seller; admins approve/reject applications and direct registrations.
- **Moderated listings** — seller listings stay pending until admin approval;
  admins can feature, reject or remove listings.
- **Advanced search** — backend MongoDB search, category/condition/location
  filters, price range, sorting (price, newest, popularity) and pagination.
- **Secure payments** — SSLCommerz checkout with unique transaction IDs,
  server-side verification, duplicate-payment protection and PDF receipts.
- **Orders & reviews** — pending → confirmed → shipped → delivered flow,
  one review per delivered order, seller trust ratings.
- **Bechedaw Assistant (AI)** — Gemini-powered chat routed through the backend
  that recommends real listings and answers marketplace FAQs.
- **Analytics dashboards** — MongoDB aggregation pipelines power admin,
  seller and buyer statistics with charts (Recharts).
- **Wishlist, notifications, profile management** with direct imgbb image
  upload, dark/light theme, skeleton loaders, custom 404/403 pages and
  toast notifications throughout.

## Tech Stack

- **Frontend:** Next.js (App Router), Tailwind CSS, DaisyUI, Motion, Recharts, Lucide icons, Sonner
- **Auth:** BetterAuth with MongoDB adapter + JWT (HTTPOnly cookie) role middleware on Express
- **Backend:** Express.js (modular pattern), MongoDB
- **Payments:** SSLCommerz
- **AI:** Google Gemini API (backend-only key)

## Test Credentials

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@bechedaw.com` | `Admin@123` |
| Seller (approved) | `seller@bechedaw.com` | `Seller@123` |
| User (buyer) | `user@bechedaw.com` | `User@123` |

## Environment Variables

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Deployed Express API URL |
| `NEXT_PUBLIC_BETTER_AUTH_ENABLED` | `true` for BetterAuth |
| `BETTER_AUTH_SECRET` / `BETTER_AUTH_URL` | BetterAuth secret and site URL |
| `MONGODB_URI` / `DB_NAME` | MongoDB Atlas connection (database `bechedaw`) |
| `TOKEN_BRIDGE_SECRET` | Shared secret with the server for JWT minting |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Optional Google sign-in |
| `NEXT_PUBLIC_IMGBB_KEY` | Direct image upload (profile, listings, documents) |

## Run Locally

```bash
npm install
cp .env.example .env.local   # fill in values
npm run dev                  # http://localhost:3000
```

## NPM Packages Used

next, react, react-dom, better-auth, mongodb, tailwindcss, daisyui, motion,
recharts, lucide-react, sonner, jspdf
