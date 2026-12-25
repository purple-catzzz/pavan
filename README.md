# CollectiveBuy

A **group-buying & reverse-auction web platform** built with React, TypeScript, Vite, and Tailwind CSS for two dedicated categories: **Cars** and **School Items**.

Buyers pool demand by browsing active offers or posting product requirements. Sellers (car dealers and bulk school suppliers) launch deals with a **Minimum Order Quantity (MOQ)**, lowest group price, and refundable booking/token fee—and compete by undercutting each other's bids. Once committed quantity reaches MOQ, the lowest competing quote is unlocked for the entire pool.

The platform separates **Buyer** and **Seller** into **two distinct portals** sharing one live store with real-time cross-tab sync (`localStorage` + `storage` events).

---

## Features

### Landing Hero
- Full-viewport warm off-white canvas (`#f7f7f5`) with a live **HTML5 `<canvas>` dot-matrix LED halftone reaching-hands animation** (horizontal scanline rows, 5-level dot quantization, counter-phase drift/breathe/roll over a seamless 20-second loop, periodic pose glitch-dissolve, 7 Hz row shifts, and copy quiet zone).
- Direct entry into **Buyer** (`#/cars`) and **Seller Portal** (`#/seller`).

### Separate Buyer Storefront (`#/cars`, `#/school`, `#/requests`, `#/activity`)
- Dedicated **Cars** and **School Items** pages with search, subcategory chips, status filter (`Open` / `MOQ met`), and sorting (`Closest to MOQ`, `Lowest price`, `Biggest discount`, `Ending soon`).
- Zero seller clutter on Buyer pages.
- **Deal Details Modal**: View competing seller bids ranked lowest-first, committed buyers roster (with masked names), and specifications.
- **Join Pool Checkout**: Simulated refundable commitment fee payment (`UPI` / `Card` / `NetBanking`) with instant receipt IDs.
- **Demand Board**: Upvote existing requests (`I want this`) or post new required products directly to sellers.
- **My Activity**: Track joined pools, receipts, withdrawals/refunds (simulated), and posted requests.

### Dedicated Seller Portal (`#/seller`)
- Route-guarded — accessible only when signed in with a Seller account.
- **My uploads & bids**: Track buyer commitments, MOQ progress, fees pooled, update/beat bids, or delete uploaded listings.
- **Buyer requests**: View requirements posted by buyers and click **Launch MOQ deal** to open a pre-filled upload form.
- **All live auctions**: Compete across active Cars and School Item pools to take the #1 lowest-bid spot.
- **Custom Photo Upload**: Sellers can upload product photos directly from their device (`FileReader` data URL) or use default studio images.

### Authentication & Real-Time Sync
- Role-aware **Sign In / Create Account** (`#/login`) for both Buyer and Seller accounts.
- Cross-tab synchronization via browser `storage` events so Seller uploads and bids immediately reflect in open Buyer tabs.

---

## Tech Stack

| Layer | Technology | Version |
| --- | --- | --- |
| **UI Framework** | React | `^19.3.1` |
| **Language** | TypeScript | `~7.1.2` |
| **Build Tool / Dev Server** | Vite (`@vitejs/plugin-react`) | `^8.4.5` |
| **Styling** | Tailwind CSS (`@tailwindcss/vite`) | `^4.3.5` |
| **Icons** | `lucide-react` | `^1.96.0` |
| **Linting** | `oxlint` | `^1.98.0` |
| **Canvas Graphics** | HTML5 `<canvas>` 2D API | Native |
| **Typography** | Google Fonts (`Inter`) | CDN |
| **Routing** | Hash-based SPA routing | Native |
| **Persistence** | React Context + `localStorage` | Native |
| **Deployment** | Vercel (static Vite build) | — |

---

## Design System

- **Canvas:** `#f7f7f5` (warm off-white)
- **Surfaces:** `#ffffff` with hairline `#e5e5e0` borders
- **Primary Ink:** `#111111` (buttons, headings, MOQ progress bars)
- **Muted Text:** `#9a9a9a` (two-tone display lines) and `#7b7b7b` (sublines)
- **Signature Accent:** Blurred rainbow spectrum underglow beneath primary black pill CTAs (`.cb-hero-cta` in `src/index.css`)
- **Typography:** `Inter` with tight tracking and `tabular-nums` for prices and MOQ counts

---

## Project Structure

```text
├── public/
│   └── images/                      # 8 studio product images (4 cars + 4 school items)
│       ├── car-ev-blue.jpg
│       ├── car-family-suv.jpg
│       ├── car-sedan-silver.jpg
│       ├── car-suv-white.jpg
│       ├── school-bags.jpg
│       ├── school-books.jpg
│       ├── school-tech-kit.jpg
│       └── school-uniforms.jpg
├── src/
│   ├── main.tsx                     # React root mount
│   ├── App.tsx                      # Router, #/seller guard, modal orchestration
│   ├── index.css                    # Tailwind v4, design tokens, rainbow CTA glow
│   ├── types.ts                     # TypeScript interfaces
│   ├── data/
│   │   └── seed.ts                  # Sample INR pools & buyer requests
│   ├── utils/
│   │   └── format.ts                # INR formatting, bid ranking, MOQ progress, receipts
│   ├── context/
│   │   └── StoreContext.tsx         # Central store, demo auth, localStorage & cross-tab sync
│   ├── pages/
│   │   ├── HomePage.tsx             # Landing page wrapper
│   │   ├── CategoryPage.tsx         # Separate Cars (#/cars) & School Items (#/school) pages
│   │   ├── DemandBoardPage.tsx      # Buyer Demand Board (#/requests)
│   │   ├── ActivityPage.tsx         # Buyer receipts & requests (#/activity)
│   │   ├── SellerPortalPage.tsx     # Dedicated Seller Portal (#/seller)
│   │   └── LoginPage.tsx            # Buyer & Seller login / signup (#/login)
│   └── components/
│       ├── DotMatrixHandsHero.tsx   # Live <canvas> LED halftone reaching-hands hero
│       ├── Navbar.tsx               # Separate Seller Navbar vs Buyer Navbar
│       ├── Footer.tsx               # Minimal editorial footer
│       ├── DealCard.tsx             # Buyer offer card
│       ├── DealDetailModal.tsx      # Seller bids, committed buyers & specs modal
│       ├── JoinPoolModal.tsx        # Refundable commitment fee demo checkout
│       ├── PlaceBidModal.tsx        # Seller reverse-auction bid modal
│       ├── CreateRequestModal.tsx   # Buyer product request modal
│       ├── SellerListDealModal.tsx  # Seller deal upload modal (with photo upload)
│       └── ToastContainer.tsx       # Notification toasts
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Demo Credentials

Accounts and session state are stored locally in your browser (`localStorage`):

| Role | Email | Password |
| --- | --- | --- |
| **Buyer** | `buyer@collectivebuy.in` | `password123` |
| **Seller** | `seller@collectivebuy.in` | `password123` |

*(You can also use the one-click **Demo buyer** and **Demo seller** buttons on `#/login`.)*

---

## Getting Started

```bash
npm install       # Install dependencies
npm run dev       # Start local dev server (http://localhost:5173/)
npm run lint      # Run oxlint checks
npm run build     # Typecheck (tsc -b) and build production bundle to dist/
npm run preview   # Preview the dist/ build locally
```

---

## Deployment (Vercel)

1. Import **`purple-catzzz/pavan`** on [vercel.com](https://vercel.com).
2. Confirm build settings:
   - **Framework Preset:** `Vite`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
3. Deploy — no environment variables or rewrite rules are required because routing uses URL hashes (`#/cars`, `#/school`, `#/seller`, `#/login`).

---

## Production Roadmap

This repository is a complete **interactive frontend prototype** (local demo auth, simulated payments/refunds, `localStorage` persistence). Planned production upgrades:

1. **Backend & Database:** Supabase or Node.js + PostgreSQL with real-time WebSocket updates.
2. **Authentication:** Server-side hashed auth / JWT / OTP login with role-based access control.
3. **Payments & Escrow:** Razorpay or Stripe for real refundable deposits, webhooks, and automated MOQ refunds.
4. **Media Storage:** Cloud object storage (S3 / Cloudinary / Supabase Storage) for seller-uploaded product photos.
5. **Notifications:** Email, SMS, or WhatsApp alerts for MOQ milestones, outbid events, and new seller responses.
