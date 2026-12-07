# Shubh Sajawat — website

Mobile-first catalogue website for **Shubh Sajawat**, a festive decoration shop in Nilgiri, Surat.
Customers browse collections and enquire on **WhatsApp** (single product or a whole enquiry list) — there is no online payment.

- **Framework:** Next.js 16 (App Router) · React 19 · Tailwind CSS 4
- **Data:** Firebase Realtime Database (optional) — falls back to the built-in starter catalogue
- **Admin:** `/admin` — Firebase email/password staff login
- **Hosting:** Vercel

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (what Vercel runs)
npm run typecheck
```

The site works with **no environment variables** — it uses the starter catalogue in `src/lib/seed.ts`.

## Deploy to Vercel

1. Push this folder to a GitHub repository (`_reference/` is git-ignored).
2. In Vercel → **Add New → Project** → import the repo. Framework is detected as Next.js.
3. Add environment variables (Settings → Environment Variables), see `.env.example`:
   - `NEXT_PUBLIC_SITE_URL` — your domain, e.g. `https://shubhsajawat.in`
   - the `NEXT_PUBLIC_FIREBASE_*` values (when you're ready for the admin panel)
4. Deploy. Add a custom domain under Settings → Domains.

## Turn on the admin panel (Firebase)

1. Create a project at <https://console.firebase.google.com> (free Spark plan is enough).
2. **Build → Realtime Database → Create database** (region: asia-southeast1 recommended).
3. **Rules tab** → paste the contents of `firebase-rules.json` → Publish.
   All site data lives under the `shubh` node, which the rules expect.
4. **Build → Authentication → Sign-in method** → enable **Email/Password**.
   Then **Users → Add user** for the shop owner. Copy the user's **UID**.
5. In the Realtime Database **Data** tab, add: `shubh → admins → <UID> : true`.
6. **Project settings → Your apps → Web app** → copy the config into the `NEXT_PUBLIC_FIREBASE_*` variables in Vercel, redeploy.
   For `NEXT_PUBLIC_FIREBASE_DATABASE_URL` use the address shown at the top of **Realtime Database → Data**
   (ends in `firebasedatabase.app` or `firebaseio.com`) — not the console page link.
7. **Authentication → Settings → Authorized domains** → add your Vercel/custom domain.
8. **Photo uploads:** Project settings → **Service accounts** → **Generate new private key**. Open the downloaded JSON file,
   copy **all** of it and paste it into Vercel as `FIREBASE_SERVICE_ACCOUNT` (keep it secret — never commit it), redeploy.
9. Open `/admin`, sign in, and press **Load starter catalogue** on the Dashboard. Then edit products, add photos and prices.

Photos uploaded in the admin are compressed to WebP in the browser, checked and stored by the server under `shubh/media/<id>`
(same design as Rudraksh Collection), and served at `/media/<id>` with a one-year browser + Vercel CDN cache — so each photo is read
from Firebase about once, and no paid Cloud Storage is needed. Every admin save clears the `catalog` cache tag, so changes reach all
visitors immediately (with a 60-second automatic refresh as a fallback).

## Where things live

| Path | What |
| --- | --- |
| `src/lib/config.ts` | Business name, default contact details, navigation |
| `src/lib/seed.ts` | Starter collections, products, event packages |
| `src/lib/catalog.ts` | Server-side data loading (Firebase REST → seed fallback, 60 s cache) |
| `src/lib/whatsapp.ts` | WhatsApp message builders + enquiry logging |
| `src/app/admin/*` | Admin panel |
| `firebase-rules.json` | Database security rules |

## Still needed from the shop

- High-resolution logo (current `public/logo.jpg` is 150×150)
- Real product photos, starting prices and wholesale MOQs
- Delivery area / outstation shipping terms and event-booking advance terms
- Photos of past setups for the Gallery
