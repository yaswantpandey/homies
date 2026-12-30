# Homies — Master Codebase Audit, Pricing Expansion & UI/UX Update Plan

> **Audit Date:** 22 December 2026  
> **Repository:** `c:\Users\lucifer\OneDrive\Desktop\homies`  
> **Live Deployment Checked:** `https://homiesapp-one.vercel.app`  
> **Source Documents Reviewed:**
> 1. **PDF 1:** *HOMIES | Master Feature & Launch Checklist* (Items `#001`–`#320`, P0/P1/P2 + Final Release Sign-Off)
> 2. **PDF 2:** *HOMIES | Urban Company Benchmark — 15% Lower Pricing & Service Expansion* (Prepared 19 December 2026)
> 3. **PDF 3:** *HOMIES | UI / UX & Visual Design Blueprint* (Sections 1–14, Web + Android Light/Dark Spec)

---

## Executive Summary & Live Readiness Snapshot

| Dimension | Current Codebase State | Priority / Target |
| :--- | :--- | :--- |
| **Customer Web App (`apps/web`)** | Live static/SSG + client state (`constants.ts`, Zustand `homies-cart`), 22 services, Google + Email Auth, OSM PIN coverage picker, Health Card calculator, Blog, Profile, Orders, Worker Portal UI | Needs live DB persistence, real slot capacity, payment gateway capture, itemized price/tax/cancellation breakdown, reviews & ticket queue |
| **Backend & Database** | Firestore API routes in `apps/web/app/api/**` fail closed (`503`/`401`) in production because `FIREBASE_SERVICE_ACCOUNT` is not set on Vercel; `packages/database/prisma/schema.prisma` (Postgres) exists but is unused by Next.js API routes; `/api/services/[id]` mutates in-memory `backendStore` | **P0 Blocker:** Provision `FIREBASE_SERVICE_ACCOUNT` + `{ admin: true }` claim or unify on one live DB, then seed services and bookings |
| **Security & Integrity** | `22/22` tests pass in `apps/web/tests/security-regressions.cjs`; server auth (`authenticate`), 5-attempt OTP lock, OSM Prayagraj coordinate check, and PII redaction enforced | Needs login/OTP rate limiting, malware-checked private file storage for KYC/photos, audit logs, and RBAC beyond single `admin` claim |
| **Pricing & Catalogue (PDF 2)** | 22 hardcoded services in `apps/web/lib/constants.ts` and mirrored in `apps/customer-android/.../AppData.kt`; rates differ from UC Prayagraj benchmarks | Revise 22 SKUs with clear scopes, add 71 UC-benchmarked SKUs + 60 pilot SKUs via backend CMS (not hardcoded arrays), enforce minimum visit fees |
| **UI / UX & Trust Claims (PDF 3)** | Currently uses Flipkart Blue/Yellow (`#2874F0` / `#FFE500`) light-only palette; includes countdown timer, `₹10L` vs `₹10,000` mismatch, `45-Min` SLA, and sample review counts (`12,403`, `22,043`) | **Founder decision needed on brand palette**; remove fabricated urgency/sample numbers, standardize `4:3` imagery, add Dark Mode tokens & `44×44 px` touch checks |
| **Android App (`apps/customer-android`)** | Customer Jetpack Compose app builds locally (`testDebugUnitTest` passes); no separate Technician Android App (technicians use web `/worker`) | Sync catalog from `/api/services`, align UI tokens/pricing with web, decide Android Partner App timeline vs PWA `/worker` |

---

## 1. Founder Decisions Required Before Implementation

Resolve these **3 conflicts** between earlier chat choices and the 3 new PDFs before writing UI/auth changes:

1. **Brand Identity & Colour System (Flipkart Blue vs PDF 3 Homies Teal & Warm Ivory)**
   - **Current codebase (`apps/web/tailwind.config.ts`, `apps/web/app/globals.css`, `apps/customer-android/.../theme/Color.kt`):** Uses Flipkart-inspired Blue (`#2874F0`), Yellow (`#FFE500`), Coral (`#FB641B`), and Green (`#388E3C`) light theme.
   - **PDF 3 Blueprint (Sections 2 & 13):** Explicitly directs: *"Do not imitate Flipkart, Amazon or Urban Company. Use the Homies Teal & Warm Ivory design system (`#0F766E` primary, `#115E59` deep, `#F4B544` accent, `#F7F8F6` light bg, `#172B3A` text; Dark `#101A20` bg, `#19262E` card, `#2DD4BF` primary) with Light / Dark / System theme."*
   - **Action:** Confirm whether to migrate Web + Android to the **Homies Teal & Warm Ivory Light/Dark system** or keep the current palette while adopting PDF 3 structural/card/accessibility rules.

2. **Authentication Strategy (`#015`, `#019`, `#078` Mobile OTP vs Email/Google)**
   - **Current codebase (`apps/web/app/auth/page.tsx`):** Uses Google Sign-In and Email/Password (phone OTP was removed per earlier user instruction). Partner onboarding (`apps/web/app/worker/register/page.tsx`) also relies on web session login rather than live SMS OTP.
   - **PDF 1 (`#015`, `#016`, `#019`, `#078`):** Treats **verified mobile OTP** (`#015`, `#078`) with resend timer and rate limits as P0 for customers and technicians.
   - **Recommended resolution:** Keep Google + Email/Password as the main login screen **and** add mandatory verified phone binding (Firebase Phone OTP with resend cooldown & attempt limit) before placing a booking or submitting partner KYC.

3. **Legal, Insurance, Rating & Operational Claim Cleanup (`#005`, `#254`, `#257`–`#260`)**
   - **Observed mismatches across current files:**
     - `apps/web/app/(customer)/terms/page.tsx` (line 47) & `apps/web/app/(customer)/profile/page.tsx` promise **up to ₹10,000** damage coverage, whereas `apps/web/components/home/TrustBar.tsx` (line 22) and `apps/web/components/services/ServiceProductDetailClient.tsx` advertise **`₹10L Service Guarantee`** and **`24/7 Support`**.
     - `apps/web/components/home/MostBookedCarousel.tsx` runs a synthetic resetting countdown timer (`4h 22m 15s left`).
     - `apps/web/lib/constants.ts` and `apps/customer-android/.../AppData.kt` display high hardcoded `rating` and `reviewCount` totals (`12,403`, `22,043`).
     - `apps/web/app/(customer)/privacy/page.tsx` (line 68) still shows `privacy@homiesapp.in` instead of `rayaraservices@gmail.com`.
     - `apps/web/app/(customer)/terms/page.tsx` references `Homies Services India Pvt Ltd`—verify actual registered entity name, grievance officer details, and GST status before launch.

---

## 2. Master Feature & Launch Checklist Audit (PDF 1: Items `#001`–`#320`)

Status Legend per PDF 1 Page 1: **`PASS`** · **`BUILT-NOT TESTED`** (built in code, needs live/staging verification with DB) · **`PARTIAL`** · **`FAIL / GAP`** · **`NOT BUILT`** · **`N/A`**

### 01. Product Vision, Core Platform & Navigation [P0] (`#001`–`#014`)
| Items | Requirement Summary | Current Status | Codebase Reality & Required Fix |
| :--- | :--- | :--- | :--- |
| `#001` | Separate Customer, Technician, Admin & Support roles + RBAC | `PARTIAL` | Customer, Worker (`/worker`, `/api/worker`), and single `{ admin: true }` custom claim exist; dedicated **Support** role and multi-role RBAC are missing (`apps/web/lib/api-auth.ts`) |
| `#002` | Mobile-first responsive web + tablet + desktop | `PASS` | Verified live (`390×844` & `1280×800`) on `/`, `/services`, `/services/[category]`, `/service/s8`, `/profile`, `/worker`, `/blog` |
| `#003` | Clear Prayagraj locality/pincode coverage | `PASS` | Enforced in UI (`METRO_CITIES`, OSM Leaflet picker) and server-side in `POST /api/bookings` via `postalCode(lat, lng)` (`apps/web/public/osm/coverage.js`) |
| `#004` | Admin manages categories/services/variants/prices/taxes/fees without code | `NOT BUILT` | Catalogue lives in `apps/web/lib/constants.ts`; `PATCH /api/services/[id]` mutates volatile in-memory `backendStore`; no Admin Catalogue UI exists |
| `#005` | Displayed claims backed by real records & terms | `FAIL / GAP` | `₹10L` vs `₹10,000`, `45-Min SLA`, `24/7 Support`, `38 localities`, and sample ratings/reviews (`12,403`+) are hardcoded without real backend backing |
| `#006` | Separate prod/staging/dev; no test data in prod | `PARTIAL` | Demo emulator suite exists (`apps/web/tests/demo/`); live Vercel deployment lacks `FIREBASE_SERVICE_ACCOUNT`, separating test data cleanly, but catalog/presets still need real DB launch seed |
| `#007` | Audit log for every critical action (who + when) | `PARTIAL` | Only `kycReviewedBy`/`kycReviewedAt` and `settings.updatedBy` exist; no centralized audit log collection for bookings, prices, refunds, payouts, or logins |
| `#008`–`#011` | Header, footer, search, breadcrumbs, category scope, contrast/empty states | `PASS` (mostly) | Implemented across `Navbar.tsx`, `Footer.tsx`, `BottomNav.tsx`, `CategoryServicesClient.tsx`, `ServiceProductDetailClient.tsx`; needs empty-cart/rating honesty tweaks |
| `#012` | Loading indicators, retry & network error handling | `PARTIAL` | `orders/page.tsx` and `/worker` have retry/loading states; `ComplaintAssistant` and `ServiceCard` lack full skeleton states; no offline queue for network drops |
| `#013` | Hindi + English support for Prayagraj users | `NOT BUILT` | UI copy is English-only (aside from minor Hinglish slogan ideas); no i18n toggle or Hindi translations across customer/partner flows |
| `#014` | Contact/Help reachable from critical steps without losing booking | `PARTIAL` | Help links exist in Footer/Profile/Orders (`+91 91980 65478`, `rayaraservices@gmail.com`); `/booking` checkout needs a persistent non-destructive "Need Help" drawer |

### 02. Customer App / Customer Website [P0] (`#015`–`#077`)
| Items | Requirement Summary | Current Status | Codebase Reality & Required Fix |
| :--- | :--- | :--- | :--- |
| `#015`–`#016`, `#019`, `#022` | Mobile OTP login, resend timer, rate limits, re-verify mobile change, anti-abuse | `NOT BUILT` (web auth changed) | Currently Google + Email/Password (`apps/web/app/auth/page.tsx`); phone changes in `/profile` lack OTP verification |
| `#017`, `#018` | Guest browsing; login required at booking; customer profile | `BUILT-NOT TESTED` | Guest browsing + wishlist work; `/profile` edits depend on `/api/profile` (currently `401` on Vercel until `FIREBASE_SERVICE_ACCOUNT` is set) |
| `#020`, `#021` | Multi-device logout, account deletion/data export, T&C/marketing consent | `NOT BUILT` | Only single-session sign-out exists; no self-serve account deletion, data export UI, or explicit booking-time T&C/marketing consent checkboxes |
| `#023`–`#025` | Multiple addresses, OSM map pin correction, honest unserviceable state | `PASS` (session) / `GAP` (persistence) | Session addresses + OSM `ServiceMap` work cleanly, but `partialize` in `apps/web/lib/store.ts` keeps `sessionAddresses` in memory only (not saved to `/api/profile` DB) |
| `#026`–`#028` | Visit charge disclosure, consent before saving address, pre-assignment address edit | `NOT BUILT` | No visit/travel fee logic, no address edit flow on active bookings before assignment |
| `#029`–`#037` | Categories/subcategories, filters, scope, price type, add-ons, real reviews, licensed photos | `PARTIAL` | Categories, filters, inclusions/exclusions work; missing price-type labels (`Fixed` vs `Starting at` vs `Inspection`), unverified hardcoded `rating`/`reviewCount`, external image URLs (`imimg.com`/`mygate.com`/`unsplash.com`) need license/local optimization |
| `#038`–`#049` | Booking flow: issue notes/media, live slot capacity, double-book prevention, full breakdown, coupons, reschedule/cancel, extra-work quote approval, duplicate-tap/failed-payment protection | `FAIL / GAP` | `apps/web/components/services/SlotPicker.tsx` hardcodes `UNAVAILABLE = new Set(["12:00 PM", "01:00 PM"])` and allows past slots today; `apps/web/app/(customer)/booking/page.tsx` creates multiple bookings in a `for` loop with no idempotency key, no coupon/tax/visit-fee breakdown, no issue photo upload, no reschedule/cancel API, and no quote approval UI |
| `#050`–`#057` | Detailed booking statuses, masked provider call, live ETA, OTP arrival/start, notifications, no-show reporting, downloadable invoices | `PARTIAL` | 6 statuses + Start/End OTP (`ON_THE_WAY`, `JOB_STARTED`) exist in backend; missing `ARRIVED`, `QUOTE_PENDING`, `AWAITING_APPROVAL`, `CANCELLED`, masked relay call (`tel:` exposes raw phone), live ETA, complaint/no-show action, and downloadable GST invoice PDF |
| `#058`–`#067` | Hosted payment gateway (UPI/cards/net banking/COD), transaction reconciliation, duplicate charge prevention, refund workflow, GST invoice, wallet/promo ledger | `NOT BUILT` | `/booking` displays UPI/Card/Wallet UI buttons only—no Razorpay/Cashfree SDK/webhook integration, no payment capture writing `PAYMENT_SETTLED`, no refund API, and no tax invoice generator |
| `#068`–`#077` | Verified completed-job reviews, sub-ratings, moderation, ticket queue, rework claims, referral program | `PARTIAL` | Wishlist/Rebook/`#75` & SMS/WhatsApp checkboxes/`#77` exist in UI (though no SMS/WhatsApp sending backend exists yet); Reviews (`#068`–`#070`), Support Tickets (`#071`–`#073`), Rework Flow (`#074`), and Referrals (`#076`) are `NOT BUILT` |

### 03. Technician / Service Partner App [P0] (`#078`–`#121`)
| Items | Requirement Summary | Current Status | Codebase Reality & Required Fix |
| :--- | :--- | :--- | :--- |
| `#078`–`#086` | Partner OTP signup, KYC document upload & expiry, bank/UPI verification, SOP acknowledgement, agreement, Admin suspend/correction | `PARTIAL` | Web `/worker/register` + `/api/worker` captures profile, PII redaction (`aadhaarLast4`, `panMasked`, `bankLast4`) & KYC approval; missing mobile OTP, actual Cloud Storage upload of KYC files (currently saves filenames/size metadata only!), document expiry, SOP checkbox, suspension/request-correction workflow |
| `#087`–`#098` | Working hours/days off, online toggle, accept/reject offers with timeout & fairness, map navigation, masked contact, before/after photos, incident report | `PARTIAL` | `/worker` has online toggle (`POST`/`PATCH /api/worker`), OSM link, OTP start/end (`5` attempts lock) verified in tests; missing working-hours calendar, job accept/reject + timeout, masked call relay, before/after job photo upload, and site-issue report button |
| `#099`–`#107` | Itemized extra-work quote + customer approval, category SOP checklists, rework job linking, quality appeals | `NOT BUILT` | Partners cannot submit additional parts/labour quotes requiring customer approval (`#099`–`#101`) or category SOP completion checklists |
| `#108`–`#116` | Gross/commission/TDS/net payout breakdown, payout schedule, bank failure reversal, downloadable ledger, misconduct/appeal | `NOT BUILT` | `/worker` shows total completed booking value only; no commission split, net payout ledger, settlement status, or partner appeal flow |
| `#117`–`#121` | Android-friendly offline draft resilience, push/SMS fallback, scoped permissions | `PARTIAL` | Web `/worker/register` preserves form drafts in `sessionStorage`; no dedicated Partner Android App or push notification/FCM fallback |

### 04. Admin Panel & Business Control [P0] (`#122`–`#171`)
| Items | Requirement Summary | Current Status | Codebase Reality & Required Fix |
| :--- | :--- | :--- | :--- |
| `#122`–`#129` | Live operations overview, multi-filters, operational alerts, full actor timeline, manual booking/assign/reassign/cancel, slot capacity view, CSV export | `PARTIAL` | `/dashboard` & `/bookings` support search, status pills & metrics (`BUILT-NOT TESTED` awaiting service account); missing locality/provider/date/payment filters, unassigned/SLA alerts, manual booking create/reassign/cancel actions, capacity view, and CSV export |
| `#130`–`#136` | Dynamic Category/Service/SKU CRUD, pricing modes, taxes/commission/visit fee, price history & approval | `NOT BUILT` | Missing Admin `/catalog` / `/services` management UI and Firestore/DB schema persistence |
| `#137`–`#143` | Masked customer lookup, Partner KYC doc review & expiry, suspend/reactivate, customer history, fraud blocklist | `PARTIAL` | `/workers` lets admin Approve/Reject KYC (`PATCH /api/admin/workers`); missing customer directory, document viewer/expiry alerts, suspension reasons, and fraud blocklist |
| `#144`–`#151` | Commission rules, payable/revenue/refund ledgers, gateway/COD reconciliation, maker-checker adjustments, tax exports | `NOT BUILT` | `/finance` + `/api/admin/finance` only lists `PAYMENT_SETTLED` bookings; no payout batching, commission config, refunds ledger, or GST export |
| `#152`–`#158` | Central ticket queue, SLA, safety escalations, dispute resolution, warranty redo claims | `NOT BUILT` | No `/support` or `/disputes` module in `(admin)` or Firestore |
| `#159`–`#165` | Manage banners, FAQs, policies, coupons/referrals, notification templates, pincode pauses, AI prompt versioning | `PARTIAL` | `/settings` manages platform settings (`maintenanceMode`, `autoAssign`, fees limits); banners, coupons, templates, pincode-level pauses, and AI prompt versioning are `NOT BUILT` |
| `#166`–`#171` | Granular RBAC (7 roles), MFA, session timeout, 2-person approval, full audit logs | `NOT BUILT` | Only a single `admin: true` claim exists (`apps/web/lib/api-auth.ts`); no RBAC matrix, 2-person approval, or audit logs |

### 05. AI Features & Automation [P1] (`#172`–`#205`)
| Items | Requirement Summary | Current Status | Codebase Reality & Required Fix |
| :--- | :--- | :--- | :--- |
| `#172`–`#179` | Hindi/English AI finder, AI booking flow, AI complaint triage, policy-grounded FAQ, quote explainer, non-definitive image disclaimer | `PARTIAL` | `ComplaintAssistant.tsx` + `/api/ai/analyze` supports Gemini text + photo analysis, but: (a) lacks live `GEMINI_API_KEY` on Vercel, (b) fallback mock returns misleading `confidence: 0.88`, (c) parses `audio` form field but discards it, (d) lacks UI disclaimer on photo triage (`#177`) & emergency escalation warning (`#198`–`#199`) |
| `#180`–`#196` | Technician AI job brief/voice notes/SOP & Admin AI ticket routing/forecasting/fraud flags | `NOT BUILT` | Zero technician-side or admin-side AI tooling exists yet |
| `#197`–`#205` | AI disclosure, no unsafe DIY wiring/gas instructions, PII redaction before LLM calls, human-override logs | `PARTIAL` | PII isn't intentionally sent in `/api/ai/analyze`, but no system prompt guardrail blocks unsafe electrical/gas DIY advice (`#198`), no emergency escalation trigger (`#199`), no consent notice before photo upload (`#203`), and no AI log/override store (`#204`) |

### 06. Dispatch, Booking Engine & Notifications [P0] (`#206`–`#219`)
| Items | Requirement Summary | Current Status | Codebase Reality & Required Fix |
| :--- | :--- | :--- | :--- |
| `#206`–`#213` | Skill + KYC + pincode + slot capacity matching, offer timeout/retry/reassign, prevent double accept, surge pause | `PARTIAL` | `POST /api/bookings` picks first available verified worker (`workersSnap.limit(1)`) without pincode, slot overlap, or travel buffer checks; no offer accept/reject timeout loop |
| `#214`–`#219` | Transactional SMS/WhatsApp/Push/Email dispatch on lifecycle events, delivery logs, masked phone numbers | `NOT BUILT` | Notification toggles save boolean flags only; no MSG91/Twilio/WhatsApp Business/FCM/Resend integration or phone masking |

### 07. Security, Privacy, Reliability & Tech [P0] (`#220`–`#247`)
| Items | Requirement Summary | Current Status | Codebase Reality & Required Fix |
| :--- | :--- | :--- | :--- |
| `#220`–`#227` | HTTPS, rate limiting/bot checks, backend RBAC, sanitization, secure uploads, server secrets, PCI-safe payments, vuln scan | `PARTIAL` | HTTPS (Vercel), backend token checks (`api-auth.ts`), OTP attempt lockouts (`5` tries), and `22/22` regression tests **PASS**; **Missing:** auth/API rate limiting, CAPTCHA/AppCheck on signup/AI, real private Storage uploads for KYC/photos, payment gateway PCI setup, automated `npm audit`/dependency scan |
| `#228`–`#234` | Privacy notice, minimal data collection, explicit consent, retention schedule, deletion workflow, breach plan | `PARTIAL` | `privacy/page.tsx` covers DPDP Act basics (needs `rayaraservices@gmail.com` email fix); missing working deletion/export request flow and retention automation |
| `#235`–`#242` | Automated encrypted backups, uptime/error monitoring, load testing, low-bandwidth mobile optimization, retry-safe APIs, DR plan | `PARTIAL` | Mobile UI optimized & zero horizontal overflow verified; **Missing:** Firestore/DB scheduled backups, Sentry/monitoring alerts, idempotency keys on `POST /api/bookings`, load tests |
| `#243`–`#247` | Android/iPhone/Desktop browser matrix, WCAG keyboard focus, accessible contrast, form validation, alt text | `PARTIAL` | Alt text, semantic buttons/labels, and keyboard focus outlines (`globals.css`) present; real iOS Safari + low-end Android + full Dark Mode contrast testing pending |

### 08–12. Policies, UC Readiness, QA, Pilot & Sign-Off [P0/P1] (`#248`–`#320`)
- **Policies & Trust (`#248`–`#260`):** `privacy`, `terms`, `refund`, `safety`, `contact` routes exist, but require legal review, updating `privacy@homiesapp.in` -> `rayaraservices@gmail.com`, aligning `₹10L` vs `₹10,000` warranty copy, removing the countdown timer (`MostBookedCarousel.tsx`), and removing sample review counts until live verified reviews exist.
- **UC Competitive Parity (`#261`–`#282`):** Discovery UI & transparent scope cards exist on `/service/[id]`; missing funnels/analytics instrumentation (`search`, `category_open`, `add_to_cart`, `booking_confirmed`), Hindi support, repeat/referral flows, and unit-economics commission tracking.
- **QA & Pilot (`#283`–`#320`):** Run `20` E2E pilot checks (`#283`–`#302`) and Prayagraj launch prep (`#303`–`#314`) **starting in 1–2 tightly staffed zones (e.g., Civil Lines `211001` & Tagore Town `211002`)** with `>=2` vetted providers per launch category before opening all 38 localities.

---

## 3. Urban Company Prayagraj Pricing Benchmark & Catalogue Expansion (PDF 2)

> **Rule from PDF 2 Page 1 & Page 11:**
> - **Formula:** `15% below = UC listed price × 0.85` (rounded down to ₹5/₹10 step).
> - **Do NOT apply flat 10% commission blindly** on ₹40–₹100 SKUs (`₹40` leaves only `₹36` before technician travel/fuel). Enforce a **minimum visit/order fee** (e.g. ₹149–₹199 cart minimum) or grouped add-ons / inspection fee.
> - **Compliance rule:** Only market *"15% lower than Urban Company"* on SKUs with an exact comparable UC benchmark. Label unverified categories/SKUs cleanly as **Starting / Pilot / Inspection Prices**.

### 3A. Audit of Current 22 Live Services (`apps/web/lib/constants.ts`) vs PDF 2
| ID | Current Service | Live Price | UC Prayagraj Benchmark | Suggested Homies Price | Required Code / Scope Update |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `s1` | Fan Installation | ₹199 (MRP ₹299) | Starts ₹89 | **₹75** | Clarify basic ceiling fan install only; balancing/regulator extras separate |
| `s2` | Switchboard Installation | ₹149 (MRP ₹199) | ₹169 | **₹140** | Align scope to standard modular board installation; board/wires extra |
| `s3` | MCB Installation & Repair | ₹349 | ₹99 (single-pole install) | **₹85** (single-pole install) | Split install (`₹85`), replacement (`₹65`), and fault-diagnosis SKUs; MCB extra |
| `s4` | CCTV Camera Installation | ₹799 (MRP ₹999) | ₹229 (Wi-Fi single cam) | **Keep ₹799** (DVR pkg) + add **₹190** (Wi-Fi cam) | Add standalone single Wi-Fi camera install SKU at `₹190`; keep DVR multi-cam quote |
| `s17` | Inverter & Battery Servicing | ₹249 (MRP ₹349) | ₹139 basic servicing | **₹115** basic / **₹199** full test | Split terminal cleaning/water top-up (`₹115`) from advanced load testing (`₹199`) |
| `s5` | Pipe Leakage Repair | ₹249 (MRP ₹349) | No exact same-scope UC | **Keep ₹249 from** | State included minor joint sealing & labour time; quote concealed/major leaks after visit |
| `s6` | Toilet Flush Repair | ₹249 | ₹129 flush tank repair | **₹105** basic flush repair | Separate basic valve/mechanism tuning (`₹105`) from major replacement (parts extra) |
| `s7` | Geyser Installation | ₹399 (MRP ₹499) | ₹399 | **₹335** | Specify accessible wall-mount install; extra plumbing/wiring modifications billed separately |
| `s18` | Water Tank Cleaning (1000L) | ₹599 (MRP ₹799) | No exact UC verified | **Keep ₹599** | State 1000L capacity, method, and water/access requirements clearly |
| `s8` | Full Home Deep Clean | ₹1,999 (MRP ₹2,499) | No exact comparable UC | **Keep ₹1,999 (pilot)** | Define BHK/sq ft, bathroom count, included surfaces, and exact exclusion rules |
| `s9` | Sofa Cleaning (3-Seater) | ₹649 (MRP ₹799) | No exact comparable UC | **Keep ₹649 (pilot)** | Clarify 3-seat cap, fabric exclusions, drying window, and stain limits |
| `s19` | Kitchen Deep Degreasing | ₹999 (MRP ₹1,199) | UC complete kitchen starts ₹2,099 | **Keep ₹999** (if narrower scope) or split | Clarify cabinet interiors/chimney exclusions vs full Complete Kitchen (`₹1,780`) |
| `s10` | AC Service (1.5 Ton Split) | ₹499 (MRP ₹699) | Foam-jet starts ₹625 | **₹449** basic wet / **₹530** foam-jet | Split Basic Wet Service (`₹449`) and Foam-Jet Service (`₹530`); stop mixing labels |
| `s11` | RO Water Purifier Service | ₹399 (MRP ₹499) | Exact UC price not verified | **Keep ₹399 from** | Clarify labour/TDS check only; filters/membranes itemized separately |
| `s12` | Refrigerator Repair | ₹599 | No exact matching UC | **Keep ₹599 (inspection/diagnosis)** | Never promise full repair for ₹599; gas/parts/compressor quoted separately |
| `s20` | AC Gas Charging (R32/R410A) | ₹1,999 (MRP ₹2,499) | ₹3,000 gas refill & check-up | **₹1,999 starting** OR **₹2,550 full refill** | Only show fixed refill if refrigerant weight, leak test, and parts cost sustain margin |
| `s13` | Door Repair & Adjustment | ₹249 (MRP ₹299) | ₹129 minor / ₹199 major | **₹110** minor / **₹170** major / **₹249** pack | Split minor alignment (`₹110`), major planing/trimming (`₹170`), and multi-issue (`₹249`) |
| `s14` | Furniture Assembly | ₹499 | No exact fixed UC SKU | **Keep ₹499 from** | Define standard item size/count; large wardrobes/hydraulic beds quoted after inspection |
| `s15` | Single Room Painting | ₹2,999 (MRP ₹3,499) | No exact comparable UC | **Keep ₹2,999 (estimate)** | Specify room sq ft, paint brand/grade, putty/primer/ceiling rules |
| `s16` | Waterproofing Treatment | ₹5,999 | No exact comparable UC | **Keep ₹5,999 (starting quote)** | Quote per sq ft after moisture/leakage inspection; state exact warranty conditions |
| `s21` | Cockroach & Ant Control | ₹699 (MRP ₹899) | No exact UC verified | **Keep ₹699 from** | Split into 1BHK (`₹599`) / 2BHK (`₹799`); disclose gel/spray re-entry & pet precautions |
| `s22` | Termite Control Treatment | ₹1,999 (MRP ₹2,499) | No exact UC verified | **Keep ₹1,999 (starting quote)** | Quote after infestation survey; licensed chemical operators only |

### 3B. Planned Catalogue Expansion Summary (`131 New SKUs` from PDF 2 Sections 2 & 3)
*Do not upload all 131 SKUs blindly at once—first collect written labour rates from 2–3 Prayagraj providers per category, enforce cart minimums (`>= ₹149`), and roll out top-demand SKUs in phases:*
- **Phase A — 71 Competitor-Benchmarked New SKUs (`15% below UC Prayagraj`):**
  - **Electrician (`19 SKUs`):** Switch/socket `₹40`, switchboard repair `₹65`, fan uninstall `₹55`, fan repair `₹90`, regulator `₹40`, bulb/tube holder `₹55`, external wiring/5m `₹75`, internal wiring/5m `₹135`, doorbell `₹50`, single-pole MCB `₹80`, double-pole MCB `₹125`, MCB/fuse replace `₹65`, submeter `₹185`, inverter install `₹310`, stabiliser `₹100`, geyser install `₹335`, TV install `₹320`, TV uninstall `₹115`, single Wi-Fi CCTV `₹190`.
  - **Plumbing (`3 SKUs`):** Tap repair `₹40`, flush tank repair `₹105`, toilet seat cover install `₹80`.
  - **Cleaning (`22 SKUs`):** Classic/intense/move-in bathroom (`₹365` / `₹440` / `₹490`), 2B & 3B combos (`₹675`–`₹1,190`), complete kitchen `₹1,780`, chimney `₹505`, fridge `₹335`, fan `₹80`, sink `₹80`, gas stove `₹80`, microwave `₹165`, cobweb dusting `₹165`, washbasin `₹75`, mirror `₹50`, glass partition `₹55`, door add-on `₹75`, appliance pkg `₹930`, OTG `₹335`, air fryer `₹165`.
  - **Carpentry (`27 SKUs`):** Wall hanger `₹115`, bed support `₹270`, bed leg/headboard `₹165`, cupboard hinges/channels/handles/locks (`₹40`–`₹210`), door accessory `₹65`, peephole `₹80`, minor/major door repair (`₹105` / `₹165`), door hinge/lock install/replace/repair (`₹125`–`₹335`), drill & hang `₹40`, bathroom holder/mirror/glass/wooden shelf (`₹55`–`₹150`), curtain rod/blinds (`₹105`–`₹135`), window AC frame `₹225`.
- **Phase B — 60 Recommended Pilot Launch Catalogue SKUs (Label as Starting / Inspection Quotes):**
  - **Plumbing & Water (`11`):** `₹99` tap replace to `₹999` 2000L tank cleaning, motor install/inspection, float valve, leak detection.
  - **AC & Appliances (`15`):** Split wet `₹449`, foam-jet `₹530`, window AC `₹399`, AC install `₹680`, uninstall `₹550`, washing machine jet `₹975` (`15% below ₹1,149 UC`), `₹179`–`₹199` inspections (AC/WM/Fridge/Microwave/Geyser/Mixer/Chimney), RO install/uninstall (`₹399` / `₹249`).
  - **Cleaning & Hygiene (`11`):** Sofa 5-seater `₹999`, mattress single/double (`₹399` / `₹599`), carpet `₹12/sq ft`, balcony `₹299`, bathroom add-on `₹299`, water purifier exterior `₹99`, chimney deep `₹799`, move-in/out 1/2/3 BHK (`₹1,499` / `₹2,199` / `₹2,999`).
  - **Carpentry (`9`):** `₹79`–`₹299` curtain rod removal, door closer/stopper, dismantle/shift, wall shelf, picture pack, mesh measure, polishing quote.
  - **Painting & Waterproofing (`7`):** Single wall `₹699`, room labour `₹1,499`, room w/ material `₹2,999`, crack fill `₹249/10 sq ft`, terrace waterproofing `₹45/sq ft`, surveys `₹199`.
  - **Pest Control (`7`):** General inspection `₹149`, cockroach 1/2BHK (`₹599` / `₹799`), bed bug `₹999`, mosquito `₹799`, rodent/termite inspection `₹199`.

---

## 4. UI / UX & Visual Architecture Gap List (PDF 3)

Even regardless of the Teal vs Flipkart Blue palette decision, these **structural UI/UX fixes from PDF 3** apply directly across `apps/web` and `apps/customer-android`:

1. **Homepage Cleanup & Hierarchy (`apps/web/app/(customer)/page.tsx`, `HeroBanner.tsx`, `MostBookedCarousel.tsx`, `HomeShowcaseGrids.tsx`):**
   - Consolidate competing promo claims and auto-rotating banners (`PROMO_BANNERS`) into **1 calm hero** (`"Ghar ke kaam, ab aasaan."`) with 1 primary CTA (`Book a service`) and verified Prayagraj locality badge.
   - Remove the resetting countdown timer in `MostBookedCarousel.tsx`.
   - Keep one clear `Popular Services` rail instead of duplicating carousels (`MostBookedCarousel` + `HomeShowcaseGrids`), and add a **Verified Customer Reviews** carousel backed only by completed bookings (`#036`).
2. **Standardized Service Card Anatomy (`ServiceCard.tsx`, `MostBookedCarousel.tsx`, `HomeShowcaseGrids.tsx`, Android cards):**
   - Standardize **4:3 image crop ratio** and consistent corner radii (`16px` cards, `12px` inputs, `20–24px` bottom sheets) instead of mixing tall cards, `rounded-none`, `rounded-xl`, `rounded-3xl`, and pill overload.
   - Display **Price Type** (`₹75 Fixed` vs `Starting ₹249`), concise **1-line Scope Note** (`Standard ceiling fan · existing wiring`), **approx. duration**, and **verified rating/count only when real** (hide count or show `"New"` until verified orders exist).
3. **Service Detail & Add-on Rules (`ServiceProductDetailClient.tsx`):**
   - Explicitly separate **Included**, **Not Included**, **Material/Parts Extra Policy**, **Warranty/Rework Terms**, and **Cancellation Rules** before checkout.
   - Ensure optional add-ons remain unchecked by default and price breakdowns never surprise the user.
4. **Checkout, Slot & BottomNav Alignment (`booking/page.tsx`, `SlotPicker.tsx`, `BottomNav.tsx`):**
   - Replace hardcoded `SlotPicker` unavailable times with real slot capacity + disabled past-time slots for `Today`, and **never advertise 45-min ETA unless dispatch-confirmed**.
   - Prevent double-booking when `quantity > 1` by grouping line items into one order/checkout transaction with idempotency key, full itemised breakdown (`service`, `visit fee`, `discount`, `tax`, `total`), and T&C/cancellation summary.
   - Decide Bottom Navigation items: current `BottomNav.tsx` uses `Home | Categories | Health Card | Orders | Profile`; PDF 3 Section 4 recommends `Home | Categories | Bookings | Help | Profile` (note keeping `Health Card` prominent vs putting it inside Home/Profile + Help in nav).
   - Add **explicit safety/methodology disclaimer** inside `HealthCardWizard.tsx` stating the Digital Health Pass is a self-assessment questionnaire, not a certified physical engineering inspection.
5. **Accessibility, Tokens & Cross-Platform Parity:**
   - Standardize spacing on an `8px` scale (`4, 8, 12, 16, 24, 32, 40, 48`), verify **`>= 44×44 px` touch targets** across icon/stepper buttons (`ServiceCard` `- / +`, `BottomNav`, `AccountServiceGrid`), add **Light/Dark/System theme CSS variables**, use consistent skeleton loaders, and replace hardcoded prices in `apps/customer-android/.../AppData.kt` with backend `/api/services` data.

---

## 5. Phased Execution Roadmap (`P0` Launch -> `P1` Competitive Parity -> `P2` Scale)

### Phase 0 — Environment, Legal & Founder Sign-Off (Immediate Blockers)
- [ ] **Founder Decisions:** Lock Brand Palette (Flipkart Blue vs PDF 3 Teal/Ivory + Dark mode) and Phone OTP requirement.
- [ ] **Firebase Admin Credentials:** Add `FIREBASE_SERVICE_ACCOUNT` to Vercel project env + grant `{ admin: true }` custom claim to admin account(s); configure `SEED_SECRET` and seed Firestore `services` & `categories`.
- [ ] **Honest Copy & Policy Alignment (`terms`, `privacy`, `TrustBar`, `MostBookedCarousel`, `ServiceProductDetailClient`, `constants.ts`):**
  - Replace `privacy@homiesapp.in` -> `rayaraservices@gmail.com` in `apps/web/app/(customer)/privacy/page.tsx`.
  - Standardize warranty & insurance terms (`₹10,000` vs `₹10L` mismatch) and verified company legal entity name.
  - Remove resetting fake countdown (`MostBookedCarousel.tsx`), blanket `"45-min / 24/7 / 38 localities"` claims unless staffed, and sample review counts until live verified reviews exist.

### Phase 1 — Backend Catalogue, Pricing Rules & Security Foundations (`[P0]`)
- [ ] **Single Catalogue Source of Truth:** Serve Web (`constants.ts` fallback only) and Android (`AppData.kt` cache fallback only) from Firestore `/services` with new fields: `priceType` (`fixed` | `starting` | `inspection`), `scopeNote`, `minimumVisitFee`, `commissionRate`, `taxRate`, `partsPolicy`, `warrantyDays`, and `isActive`.
- [ ] **Apply PDF 2 Rate Card + Top Benchmarked SKUs:** Update existing 22 SKUs cleanly (split AC Wet vs Foam-Jet, Door minor/major, MCB install/repair, Fan install/repair, Flush basic/major), enforce minimum order/visit thresholds, and roll out validated high-demand SKUs per local technician quote checks (`PDF 2 Sec 6`).
- [ ] **P0 Auth, Uploads & Security Hardening:** Add secondary Phone OTP verification for booking/KYC if approved; replace filename-only KYC metadata in `/api/worker` with signed Firebase Storage private uploads + file-type/size checks; add rate limits on `/api/auth`, OTP endpoints, and `/api/ai/analyze`.
- [ ] **Unify or Retire Unused Schema:** Either retire stale unused Prisma/Postgres boilerplate or document Firestore + Cloud Functions/Next API as canonical DB so no schema drift exists.

### Phase 2 — Real Booking, Capacity Slots, Payments & Invoices (`[P0]`)
- [ ] **Dynamic Slot & Capacity Engine:** Upgrade `SlotPicker.tsx` + add `/api/slots` querying real worker working hours, travel buffers, and existing active bookings (auto-disabling past slots today).
- [ ] **Unified Checkout & Idempotent Booking API (`booking/page.tsx` + `/api/bookings`):** Group cart line-items into a single idempotent order with full breakdown (`Service`, `Visit Fee`, `Tax/GST`, `Coupon/Membership Discount`, `Total Payable`), consent checkboxes, and server-side total recalculation.
- [ ] **Payment Gateway & Settlement Integration:** Integrate Razorpay/Cashfree hosted checkout + webhook verification to securely record `AUTHORIZED`/`CAPTURED`, transition `PAYMENT_SETTLED` (removing any dead client UI selection), support partial/full refunds with audit log, and generate downloadable GST invoices.
- [ ] **Booking Lifecycle Completion (`orders`, `/worker`, `/api/bookings/[id]`):** Add customer Reschedule/Cancel (with transparent fee disclosure), Partner Accept/Reject with reassignment timeout, Extra-Work Itemized Quote creation + Customer Approval gate, Before/After job photo uploads, and masked relay calling.

### Phase 3 — Admin Control, Support Queue & Partner Payouts (`[P0]`)
- [ ] **Admin RBAC & Audit Logs:** Extend single `{ admin: true }` claim into role permissions (`super_admin`, `ops`, `finance`, `support`, `kyc_reviewer`, `analyst`) + immutable `auditLogs` collection on price, KYC, booking, refund, and payout actions.
- [ ] **New Admin Modules (`apps/web/app/(admin)/`):**
  - `/catalog`: Live Category/Service/Price/Scope CRUD + locality availability + version history.
  - `/support` & `/disputes`: Complaint ticket queue (`quality`, `damage`, `delay`, `pricing`, `behaviour`, `safety`), evidence viewer, SLA tracking, refund/redo limits.
  - Upgrade `/bookings` (manual booking create, assign/reassign, cancel, export) and `/finance` (commission engine, provider payable ledger, gateway/COD reconciliation, payout batching).
  - Upgrade `/workers` (view uploaded KYC docs, doc expiry tracking, suspend/reactivate/appeal).

### Phase 4 — Reviews, Notifications, AI Safety & Theme/Accessibility Polish (`[P1]`)
- [ ] **Verified Reviews System:** Allow ratings & sub-ratings (`punctuality`, `quality`, `behaviour`) **only after `JOB_COMPLETED`/`PAYMENT_SETTLED`**, tied to booking ID, replacing static ratings.
- [ ] **Real Transactional Notifications:** Wire WhatsApp Business / SMS (MSG91/Twilio) / FCM push on booking confirm, assignment, en route, OTP, quote approval, completion, and refund—respecting `/profile` notification consent toggles and masking sensitive lock-screen text.
- [ ] **AI Safety & Guardrails (`ComplaintAssistant.tsx` + `/api/ai/analyze`):** Configure live `GEMINI_API_KEY`, replace `0.88` fallback confidence with an explicit *"Estimated — Final price after technician inspection"* tag, enforce prompt rules refusing dangerous electrical/gas DIY instructions, escalate emergencies to SOS, and log prompt/model/human-override metadata.
- [ ] **UI Blueprint & Accessibility Polish (PDF 3):** Apply chosen Design Tokens (`Light`/`Dark`/`System`), `4:3` uniform service media, `44×44 px` touch targets, skeleton loaders, Hindi language pack, and funnel telemetry (`search` -> `booking_confirmed`).

### Phase 5 — QA Matrix & Prayagraj Pilot Launch (`[P0]` Gate)
- [ ] Execute all `20` E2E test scenarios (`#283`–`#302` covering slow network, duplicate taps, out-of-PIN rejection, OTP lockouts, extra-work approval, payment failure recovery, and Android/iOS/Desktop browsers).
- [ ] Onboard and physically vet **`>= 2` technicians per priority category** in 1–2 core Prayagraj launch zones (e.g., Civil Lines `211001` & Tagore Town `211002`), complete 5–10 supervised pilot bookings (`#302`), and complete the Sign-Off Table below before expanding city-wide.

---

## Final Release Sign-Off Tracker (From PDF 1 Page 13)

| Area | Owner | Current Status | Launch Gate / Next Step |
| :--- | :--- | :--- | :--- |
| **Customer App (Web & Android)** | Dev + Design | `PARTIAL` (`UI built; DB/Payments/Slots missing`) | Wire Firestore catalog, real slots, checkout breakdown & Android API sync |
| **Technician Portal & App** | Dev + Ops | `PARTIAL` (`Web /worker built; Quotes/Photos/Payouts missing`) | Add Storage KYC docs, extra-work quotes, before/after proof & payout ledger |
| **Admin Panel** | Dev + Ops | `PARTIAL` (`UI built; Catalog/Tickets/RBAC/Audit missing`) | Add `FIREBASE_SERVICE_ACCOUNT`, Catalog CRUD, Tickets, RBAC & Audit logs |
| **Booking & Dispatch Engine** | Dev + Ops | `PARTIAL` (`OTP & PIN check tested; Auto-timeout/Capacity missing`) | Enforce slot capacity, worker hours, timeout reassignment & notifications |
| **Payments & Refunds** | Dev + Finance | `NOT BUILT` | Integrate UPI/Card gateway, webhooks, settlements, refunds & GST invoices |
| **AI & Automation** | Dev + Safety | `PARTIAL` (`Text/Image triage exists; Guardrails missing`) | Add `GEMINI_API_KEY`, disclaimers, safety refusals & voice support |
| **Security & Privacy** | Dev + Security | `PASS` (`22/22` tests) / `PARTIAL` (Ops hardening) | Add rate limits, private Storage KYC, deletion flow & DB backups |
| **Policies & Customer Trust** | Founder + Legal | `FAIL / GAP` | Reconcile ₹10K/₹10L claims, `privacy@`, entity name, fake timer & sample counts |
| **Pilot Bookings (Prayagraj)** | Founder + Ops | `NOT STARTED` | Collect 2–3 local provider quotes & complete 5–10 supervised pilot jobs |
| **Founder Final Approval** | Founder | `PENDING` | Approve only when all `[P0]` items pass with staging/live evidence |
