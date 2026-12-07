<div align="center">

<img src="public/icons/icon-192.png" alt="Shubh Sajawat logo" width="110" />

# Shubh Sajawat — Festive Décor Website

**Festive décor, beautifully curated · Best quality at low price**

Catalogue website for **Shubh Sajawat**, a festive decoration shop in Nilgiri, Surat. It sells retail and wholesale and offers event & balloon decoration.
Customers browse, build an enquiry list and order on **WhatsApp**, with no payment gateway and no sign-up.

[**🌐 Live site → shubh-sajawat.vercel.app**](https://shubh-sajawat.vercel.app)

![Next.js](https://img.shields.io/badge/Next.js_16-000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-149eca?logo=react&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06b6d4?logo=tailwindcss&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Realtime_DB_+_Auth-ffca28?logo=firebase&logoColor=black)
![Vercel](https://img.shields.io/badge/Hosted_on-Vercel-000?logo=vercel&logoColor=white)
![Lighthouse](https://img.shields.io/badge/Lighthouse-SEO_100_·_A11y_100-0e7a72)

<img src="docs/screenshots/home.jpg" alt="Shubh Sajawat home page" width="100%" />

</div>

---

## ✨ Highlights

| For customers | For the shop |
| --- | --- |
| 🛍️ Browse 13 collections: torans, rangoli, diyas, lights, Navratri shringaar, Ganpati décor, balloons… | 🔐 Staff-only admin panel (Firebase email login + password reset) |
| 🔎 Search and filter by category, retail or wholesale | 📦 Add and edit products, prices, wholesale MOQ and photos from a phone |
| 💬 One-tap **WhatsApp enquiry** with the product, quantity and link pre-filled | 🖼️ Photo uploads compressed to WebP in the browser, served from Vercel's CDN |
| 📝 **Enquiry list**: collect several items and send them in one message | ⚡ Every save reaches all visitors instantly (cache-tag refresh) |
| 🎈 Event & balloon decoration packages and a past-work gallery | 📊 Enquiry log, festival banners and announcements in Settings |
| 📍 Store map, opening hours, directions | 🆓 Runs on free tiers (Vercel Hobby + Firebase Spark) |

## 📸 Screenshots

### Desktop

| Home | Shop |
| --- | --- |
| <img src="docs/screenshots/home.jpg" alt="Home page" /> | <img src="docs/screenshots/products.jpg" alt="Shop with search and filters" /> |
| **Product page** | **Collections** |
| <img src="docs/screenshots/product.jpg" alt="Product page with WhatsApp enquiry" /> | <img src="docs/screenshots/collections.jpg" alt="Collections" /> |
| **Event & balloon décor** | **Wholesale** |
| <img src="docs/screenshots/events.jpg" alt="Event decoration packages" /> | <img src="docs/screenshots/wholesale.jpg" alt="Wholesale enquiries" /> |
| **Visit the store** | **Privacy Policy** |
| <img src="docs/screenshots/visit.jpg" alt="Store location and hours" /> | <img src="docs/screenshots/privacy.jpg" alt="Royal-themed privacy policy" /> |

**Staff sign-in**

<img src="docs/screenshots/admin.jpg" alt="Staff portal sign-in" width="100%" />

### Mobile

<p align="center">
  <img src="docs/screenshots/mobile-home.jpg" alt="Mobile home" width="23%" />
  <img src="docs/screenshots/mobile-products.jpg" alt="Mobile shop" width="23%" />
  <img src="docs/screenshots/mobile-product.jpg" alt="Mobile product page" width="23%" />
  <img src="docs/screenshots/mobile-privacy.jpg" alt="Mobile privacy policy" width="23%" />
</p>

## 🧱 How it works

```mermaid
flowchart LR
  V[Visitor] -->|pages| CDN[Vercel CDN + ISR]
  CDN -->|catalogue, cached 60 s, tag "catalog"| RTDB[(Firebase Realtime DB)]
  V -->|Enquire| WA[WhatsApp chat with the shop]
  A[Staff /admin] -->|Firebase Auth| RTDB
  A -->|photo upload| API[/api/admin/media/]
  API -->|service account| RTDB
  A -->|after every save| RV[/api/revalidate/] -->|clears cache| CDN
  V -->|/media/id, cached 1 year| CDN
```

- **Catalogue:** server components read the Realtime Database over REST, cached for 60 s with the `catalog` tag. Admin saves clear the tag, so changes are live immediately. If Firebase isn't configured, the built-in starter catalogue in `src/lib/seed.ts` is used.
- **Photos:** like the Rudraksh Collection project, photos are compressed in the browser and checked by the server (admin, real image type, size). They're stored under `shubh/media/{id}` and served at `/media/{id}` with a one-year CDN cache, so Firebase is read about once per photo.
- **Security:** CSP and security headers, database rules that only let admins write the catalogue and only the server write photos, and an admin area hidden from search engines.
- **SEO:** metadata on every page, sitemap, robots, LocalBusiness JSON-LD, Open Graph image with the logo, and `llms.txt`.

## 🛠️ Tech stack

**Next.js 16** (App Router, Turbopack) · **React 19** · **TypeScript** · **Tailwind CSS 4** · **Firebase** Realtime Database + Auth · **Vercel** (hosting, CDN, Analytics, Speed Insights) · lucide-react · sharp

## 🚀 Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (what Vercel runs)
npm run typecheck
npm run icons      # rebuild favicon / app icons from public/logo.jpg
```

The site works with **no environment variables**, using the starter catalogue in `src/lib/seed.ts`.

## ☁️ Deploy to Vercel

1. Import this repo in Vercel (**Add New → Project**). The framework is detected as Next.js.
2. Add environment variables (see `.env.example`):
   - `NEXT_PUBLIC_SITE_URL` — e.g. `https://shubh-sajawat.vercel.app`
   - `NEXT_PUBLIC_FIREBASE_*` — web app config
   - `FIREBASE_SERVICE_ACCOUNT` — server-only, needed for photo uploads
3. Deploy, then turn on **Analytics** and **Speed Insights** in the Vercel project.

## 🔥 Turn on the admin panel (Firebase, free Spark plan)

1. Create a Firebase project → **Realtime Database** (region asia-southeast1).
2. **Rules** tab → paste `firebase-rules.json` → **Publish**. All data lives under the `shubh` node.
3. **Authentication → Sign-in method** → enable **Email/Password** → **Users → Add user**, then copy the UID.
4. **Data** tab → add `shubh → admins → <UID> : true`.
5. **Project settings → Your apps → Web app** → copy the config into the `NEXT_PUBLIC_FIREBASE_*` variables.
   For `NEXT_PUBLIC_FIREBASE_DATABASE_URL`, use the address at the top of **Realtime Database → Data**
   (ends in `firebasedatabase.app`), not the console page link.
6. **Project settings → Service accounts → Generate new private key** → paste the whole JSON into Vercel as
   `FIREBASE_SERVICE_ACCOUNT`. Keep it secret and never commit it.
7. **Authentication → Settings → Authorized domains** → add your Vercel or custom domain. Redeploy.
8. Open `/admin`, sign in, press **Load starter catalogue**, then add photos and prices.

## 📁 Where things live

| Path | What |
| --- | --- |
| `src/lib/config.ts` | Business name, contact details, navigation |
| `src/lib/policies.ts` | Numbers used on the Terms / Privacy pages (advance %, return window…) |
| `src/lib/seed.ts` | Starter collections, products, event packages |
| `src/lib/catalog.ts` | Server-side catalogue loading (Firebase REST → seed fallback, cached) |
| `src/lib/whatsapp.ts` | WhatsApp message builders and enquiry logging |
| `src/lib/server/*` | Admin check, service-account DB access, photo storage |
| `src/app/admin/*` | Admin panel |
| `firebase-rules.json` | Database security rules |
| `scripts/make-icons.mjs` | Generates every icon from the logo |

## 📋 Still needed from the shop

- High-resolution logo (current `public/logo.jpg` is 150×150), then run `npm run icons`
- Real product photos, starting prices and wholesale MOQs
- Confirm the terms in `src/lib/policies.ts` (event advance, cancellation, return window)
- Photos of past setups for the Gallery

---

<div align="center">
Built by <a href="https://github.com/progammer24052025-png">Rudraksh Patel</a> · Shubh Sajawat, 148 Santoshi Nagar, opp. Shanti Nagar, Nilgiri, Surat · <a href="https://wa.me/919054095859">WhatsApp +91 90540 95859</a> · <a href="https://www.instagram.com/shubh_sajawat_surat/">@shubh_sajawat_surat</a>
</div>
