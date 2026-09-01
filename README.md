# 🏠 HomiesApp — On-Demand Home Services Platform

[![Next.js](https://img.shields.io/badge/Next.js-14.2-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.4-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![Firebase](https://img.shields.io/badge/Firebase-Auth_%26_Firestore-FFCA28?style=for-the-badge&logo=firebase)](https://firebase.google.com/)
[![Gemini AI](https://img.shields.io/badge/Google_Gemini-2.5_Flash-8E44AD?style=for-the-badge&logo=google)](https://deepmind.google/technologies/gemini/)

**HomiesApp** is a modern, high-performance, full-stack home services platform built for urban markets, featuring a hyper-local customer portal, an AI-powered repair diagnostic assistant, a digital Smart Home Health Card system, and a comprehensive admin management suite.

---

## ✨ Features & Architecture Highlights

### 🛍️ Customer Platform
- **Hyper-Local Area Selection**: Real-time Prayagraj neighborhood selector (*Civil Lines, Naini, Allahpur, Katra, Mumfordganj, George Town, etc.*).
- **Rich Service Catalog**: 22+ standardized home repair services with upfront INR pricing, inclusions/exclusions lists, 30-day warranty badges, and high-definition photography across 7 categories:
  - ⚡ **Electrician**: Ceiling Fan Installation, Switchboard Repair, MCB Box Maintenance, CCTV Camera Setup, Inverter & Battery Servicing.
  - 💧 **Plumbing**: Pipe Leakage Fixing, Toilet Flush Repair, Wall Geyser Mounting, 1000L Overhead Water Tank Cleaning.
  - 🧹 **Cleaning**: 360° Full Home Deep Clean, 3-Seater Sofa Steam Extraction, Kitchen Tile & Chimney Degreasing.
  - ❄️ **AC & Appliances**: 1.5 Ton Split AC Jet Cleaning, Refrigerant R32/R410A Gas Charging, RO Purifier Servicing, Refrigerator Repair.
  - 🔨 **Carpentry**: Door Hinge Alignment, Lock Fitting, Flatpack Furniture Assembly.
  - 🎨 **Painting & Waterproofing**: Single Room Emulsion Painting, Terrace Crystalline Waterproofing.
  - 🪳 **Pest Control**: Odorless Herbal Cockroach Gel, 1-Year Guaranteed Termite Barrier Treatment.
- **Cart & Checkout Flow**: Persistent Zustand cart store, address selector, date/time slot picker, and OTP job tracking.

### 🛡️ Smart Home Health Card System (`/health-card`)
- **AI Home Safety Audit**: Calculates a 0–100 safety score for electrical wiring, plumbing pipelines, and household appliances.
- **Digital Health Pass Badge**: Dark glassmorphic pass card showing hazard alerts, grade badges, and 1-click booking CTAs.

### 🤖 Gemini AI Repair Assistant
- **Multimodal Complaint Diagnosis**: Describe or upload a photo of a broken appliance or fitting to receive instant AI diagnostics, estimated price ranges, urgency levels, and matched service recommendations.

### 💼 Admin & Partner Dashboard (`/admin`, `/worker`)
- **Live Business Metrics**: Real-time GMV calculations, active booking counts, revenue tracking, and dispute management.
- **Technician Management**: Worker KYC verification (`VERIFIED`, `PENDING`, `REJECTED`), Aadhaar/PAN status, and booking status controls (`TECHNICIAN_ASSIGNED`, `ON_THE_WAY`, `JOB_STARTED`, `JOB_COMPLETED`).

---

## 🛠️ Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript (Strict Mode)
- **Styling**: Tailwind CSS & Material UI Icons (`@mui/icons-material`)
- **State Management**: Zustand with `localStorage` persistence
- **Authentication**: Firebase Authentication (Google One-Tap & Phone OTP)
- **Database & Backend**: Firebase Admin SDK (Firestore) with fallback in-memory store (`backendStore`)
- **AI Integration**: `@google/genai` (Gemini 2.5 Flash)
- **Monorepo Architecture**: Turborepo (`apps/web`, `packages/types`, `packages/database`)

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm** or **pnpm** / **yarn**

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/yaswantpandey/homies.git
   cd homies
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment Variables**:
   Create a `.env.local` file inside `apps/web`:
   ```env
   # Firebase Web Configuration
   NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
   NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
   NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id

   # Google Gemini AI Key (Optional - Fallback active if blank)
   GEMINI_API_KEY=your_gemini_api_key
   ```

4. **Run the Development Server**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🧪 Testing & Verification

- **Type Check**:
  ```bash
  npm run type-check
  ```
- **Backend API Audit**:
  ```bash
  node apps/web/scratch/test-backend-api.js
  ```

---

## 📂 Project Structure

```text
homies/
├── apps/
│   └── web/                     # Next.js 14 Web Application
│       ├── app/                 # App Router Pages & API Routes
│       │   ├── (customer)/      # Customer Facing Routes (/services, /booking, /orders, /health-card)
│       │   ├── (admin)/         # Admin Portal Routes (/admin, /admin/workers, /admin/bookings)
│       │   └── api/             # REST API Endpoints (/api/services, /api/bookings, /api/ai/analyze)
│       ├── components/          # Reusable UI & Page Components
│       ├── lib/                 # Core Stores, Constants, Firebase & AI Helpers
│       └── public/              # Static Assets & Media
├── packages/
│   ├── types/                   # Shared TypeScript Interfaces (@homies/types)
│   └── database/                # Prisma & Database Schema Definitions
└── README.md
```

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE).
