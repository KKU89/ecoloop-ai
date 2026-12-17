# 🌱 EcoLoop AI – AI-Powered E-Waste Intelligence, Tracking & Circular Economy Platform

EcoLoop AI is a full-stack, enterprise-grade circular economy platform that empowers consumers, businesses, and municipal organizations to catalog electronic waste (e-waste), obtain instant multimodal AI condition analysis using **Google Gemini Vision**, generate cryptographically verifiable **Digital QR Passports**, schedule certified doorstep pickups, track end-to-end chain-of-custody, and connect with licensed metallurgical recyclers.

---

## 🌟 Key Features

### 1. 🤖 Gemini Multimodal Vision AI Diagnostics
- Real-time photo analysis of broken, outdated, or obsolete electronics.
- Detects equipment category, specific device class/model, and visible structural physical wear.
- Formulates tri-pathway circular recommendations:
  - **Reuse & Refurbishment** (Highest circular priority)
  - **Modular Repair Guidance** (Batteries, screens, casing)
  - **Hazardous Material & Elemental Recovery** (Safe lithium isolation, gold/copper/neodymium reclamation)
- Explicit guardrails against false diagnostics: clarifies that internal silicon circuitry cannot be confirmed solely through exterior visual inspection.
- High-demand resilient fallback: primary model `gemini-3.8-flash`, with seamless fallback to `gemini-2.5-flash`.

### 2. 📱 Cryptographic QR Passports & Public Tracking
- Automatically generates a unique device identifier (e.g., `ECL-2026-XXXXX`) and printable QR code for every registered item.
- Publicly auditable digital passport page at `/track/:deviceCode`.
- 8-stage chain-of-custody tracking lifecycle:
  1. `Registered`
  2. `AI Analysed`
  3. `Pickup Requested`
  4. `Collected`
  5. `At Recycling Centre`
  6. `Under Processing`
  7. `Recycled`
  8. `Reused`
- Complete chronological timeline of events with location stamps and custodial notes.

### 3. 🚚 Certified Doorstep Pickup Logistics
- Convenient booking of pickup date and time slots (Morning, Afternoon, Evening).
- Custom courier instructions (gate codes, fragile handling, battery segregation).
- Recycler facility partner selection.

### 4. 🛡️ Two Complete Working Roles (User & Admin)
- **Circular User:** Register items, view AI intelligence reports, schedule pickups, monitor personal carbon offsets, earn Green Points, and download circular recycling certificates.
- **Operations Admin:** Global device registry, user role management (promote/demote), courier dispatch assignment, lifecycle status overrides, recycler network management, and global sustainability audits.

### 5. 🌍 Planetary Environmental Impact Ledger
- Live calculations of CO₂ emissions avoided (kg).
- Equivalent trees planted in annual carbon absorption.
- Liters of manufacturing water preserved.
- Kilograms of toxic lead and cadmium kept out of groundwater.
- Grams of gold, silver, and copper recovered for clean manufacturing.
- Direct alignment with United Nations SDGs (SDG 12, SDG 13, SDG 11, SDG 9).

---

## 🏗️ Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, TypeScript, Vite 5, Tailwind CSS, Lucide React, Canvas Confetti, QRCode.react |
| **Backend** | Python 3.11+, FastAPI, Uvicorn, Pydantic, Python-Multipart, PyJWT, Passlib (Bcrypt), QRCode |
| **Artificial Intelligence** | Google Gemini Multimodal Vision API (`gemini-3.8-flash` & `gemini-2.5-flash`) |
| **Database & Auth** | Supabase PostgreSQL, Supabase Row Level Security (RLS), Resilient Local SQLite Cache |
| **Storage** | Supabase Storage Bucket (`ewaste-images`) & Local Storage Fallback |

---

## 📁 Project Architecture

```
ecoloop-ai/
├── backend/
│   ├── .venv/                      # Python virtual environment
│   ├── uploads/                    # Local storage buffer for images
│   ├── config.py                   # Environment settings & credentials
│   ├── database.py                 # SQLite/Supabase resilient database layer
│   ├── gemini_service.py           # Gemini 3.8/2.5 Vision multimodal service
│   ├── qr_service.py               # High-resolution QR code generator
│   ├── auth.py                     # JWT security, bcrypt & RBAC guards
│   ├── main.py                     # 28 FastAPI REST API routes
│   ├── requirements.txt            # Python dependencies
│   └── .env                        # Backend environment configuration
│
├── frontend/
│   ├── public/
│   │   └── logo.jpg                # EcoLoop official brand logo
│   ├── src/
│   │   ├── components/             # Reusable UI components
│   │   │   ├── Navbar.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   ├── TrackingTimeline.tsx
│   │   │   ├── QRCodeModal.tsx
│   │   │   └── ConnectionStatusBanner.tsx
│   │   ├── context/
│   │   │   └── AuthContext.tsx     # Global authentication provider
│   │   ├── pages/                  # All 17 complete application pages
│   │   │   ├── LandingPage.tsx
│   │   │   ├── RegisterPage.tsx
│   │   │   ├── LoginPage.tsx
│   │   │   ├── UserDashboardPage.tsx
│   │   │   ├── UploadEWastePage.tsx
│   │   │   ├── AIAnalysisResultPage.tsx
│   │   │   ├── DeviceDetailsPage.tsx
│   │   │   ├── CollectionRequestPage.tsx
│   │   │   ├── QRCodeTrackingPage.tsx
│   │   │   ├── MyDevicesPage.tsx
│   │   │   ├── MyCollectionRequestsPage.tsx
│   │   │   ├── AdminDashboardPage.tsx
│   │   │   ├── ManageUsersPage.tsx
│   │   │   ├── ManageDevicesPage.tsx
│   │   │   ├── ManageCollectionRequestsPage.tsx
│   │   │   ├── RecyclerManagementPage.tsx
│   │   │   └── EnvironmentalImpactPage.tsx
│   │   ├── services/
│   │   │   └── api.ts              # Typed API client
│   │   ├── types/
│   │   │   └── index.ts            # TypeScript interfaces
│   │   ├── App.tsx                 # Client router with route guards
│   │   ├── main.tsx
│   │   └── index.css               # Tailwind CSS theme
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── tailwind.config.js
│
├── database/
│   └── schema.sql                  # Supabase PostgreSQL schema with RLS policies
├── .env.example                    # Template environment variables
├── start-backend.bat               # One-click Windows backend launcher
├── start-frontend.bat              # One-click Windows frontend launcher
└── README.md                       # Comprehensive platform documentation
```

---

## ⚡ Quick Start & Installation

### Prerequisites
- Node.js (v18+) and npm
- Python (v3.10+) or `uv`

### 1. Configure Environment Variables
Copy `.env.example` to `backend/.env` and `frontend/.env` and fill in your Supabase and Gemini credentials:

```env
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_PUBLISHABLE_KEY=your-supabase-publishable-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-secret-key

GEMINI_API_KEY=your-google-gemini-api-key
GEMINI_MODEL_ID=gemini-3.8-flash

JWT_SECRET=change-this-to-a-long-random-secret-string
```

### 2. Start the Backend API (FastAPI)
```bash
cd backend
# Using the pre-installed virtual environment:
.venv\Scripts\uvicorn.exe main:app --reload --port 8000
```
Backend API will be live at: `http://localhost:8000`  
Interactive Swagger docs: `http://localhost:8000/docs`

### 3. Start the Frontend (Vite + React)
```bash
cd frontend
npm run dev
```
Frontend will be live at: `http://localhost:5173`

---

## 🔑 Demo Credentials (One-Click Available on UI)

| Role | Email | Password | Access Rights |
|---|---|---|---|
| **Admin** | `admin@ecoloop.ai` | `Admin@1234` | Full access to Admin Console, User Management, Device Registry, Logistics Dispatch, Recyclers |
| **User** | `user@ecoloop.ai` | `User@1234` | Access to User Dashboard, AI Scanner, Pickup Bookings, Device Tracking, Impact Reports |

---

## 🗄️ Supabase Setup & Row Level Security

To apply the database schema to your Supabase project:
1. Open your **Supabase Dashboard** -> **SQL Editor**.
2. Paste the contents of `database/schema.sql`.
3. Click **Run**.
4. Create a public Supabase Storage bucket named `ewaste-images`.

*Note: EcoLoop AI features an active dual-engine resilient data layer. If your Supabase cloud project is paused or offline, the platform automatically persists all transactions in the local database buffer with identical relational constraints and zero feature interruption!*

---

## 📄 License
EcoLoop AI is distributed under the MIT Open Source License. Designed for the Global Circular Economy.
