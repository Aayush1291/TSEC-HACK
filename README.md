# Blood & Organ Tracker

> **Community Blood & Organ Donation Tracker** — an AI-powered healthcare platform.

A full-stack coordination platform connecting **blood donors, blood banks, hospitals, and administrators**. It digitises the blood-donation lifecycle — from Aadhaar-verified donor onboarding and donation-drive management to live inventory tracking and inter-organisation dispatch — and extends the same model to **organ availability and request matching** between hospitals. The goal is operational: give each stakeholder a role-scoped dashboard, keep a single source of truth for stock and records, and shorten the path between an urgent need and the organisation that can fulfil it.

> **Scope note:** This is a coordination and record-keeping tool that surfaces candidate matches and inventory visibility to help humans decide. It does **not** make clinically or legally authoritative organ-allocation or medical-eligibility decisions, and it is not validated for production clinical use.

---

## Key Features

Each item maps to an implemented API handler in the backend.

- **Donors** — registration with **Aadhaar Secure QR verification** (`pyaadhaar`) that matches name/DOB/pincode against the decoded Aadhaar record; address **geocoding** (Nominatim → GeoJSON); discovery of **nearby donation events** via MongoDB `$near`; event registration and donation history; **reward points** redeemable against hospital offers.
- **Blood banks / agencies** — per-agency **inventory** across all eight blood groups; **donation-drive** management where recording a donation auto-increments inventory and awards points; configurable **low-stock alert limits**; **dispatch** to partner hospitals with availability checks and logging; review of contract requests and hospital SOS requests.
- **Hospitals** — admin-approved registration and **partnerships** with blood banks via a contract workflow; **SOS blood requests** to partner agencies; publishing of **available organs** and **organ requests** (HLA type, blood type, demographics, urgency); **donor reward offers**.
- **Admin** — approve agency/hospital registrations; view all donors, agencies, hospitals, events, and requests; send email announcements and automated birthday mailers over SMTP.
- **Organ matching** — cross-hospital matching that filters on organ/blood type, age range, and gender, ranks by **geographic distance** (haversine), and scores donor/recipient compatibility with the **Gemini LLM** on HLA typing and conditions. High-urgency requests are flagged for emergency alerting.

> Organ-match and SOS alerts are currently **logged server-side** at the trigger point; live email/SMS delivery is marked as a TODO in the code and is not yet implemented.

---

## Technical Architecture

The frontend is a single-page React app that talks to a Django REST API over JSON. The API layer is thin (DRF `APIView` classes) and delegates business logic to handler modules, which read and write MongoDB collections directly through PyMongo. External services (Nominatim, Gemini, Gmail SMTP) are called synchronously from the handlers.

```mermaid
flowchart LR
    subgraph Client["React SPA (Vite + shadcn/ui)"]
        UI["Role dashboards:
        Donor / Blood Bank / Hospital / Admin"]
    end

    subgraph API["Django + DRF"]
        V["APIViews (auth + portal)"]
        MW["JWT / static-token middleware"]
        H["Handler modules
        (auth, agency, admin, email)"]
    end

    DB[("MongoDB
    PyMongo collections")]
    GEO["Nominatim geocoding"]
    LLM["Gemini — organ compatibility"]
    SMTP["Gmail SMTP"]

    UI -- "fetch JSON (BASE_URL)" --> V
    V --> MW --> H
    H --> DB
    H --> GEO
    H --> LLM
    H --> SMTP
```

A notable design decision: the project uses **MongoDB as a schemaless document store accessed directly via PyMongo** rather than through the Django ORM. Django models are left empty and `djongo` is configured only to satisfy the admin/ORM machinery; documents are shaped and serialised inside the handlers (ObjectId/`datetime` conversion is centralised in helpers). This trades ORM safety for flexibility, suiting the varied, nested shapes of donor, hospital, and organ records.

---

## Tech Stack

| Layer | Technology | Responsibility |
|------|------------|----------------|
| Frontend | React 18, TypeScript, Vite | SPA, role-based routing, dashboards |
| UI | shadcn/ui (Radix), Tailwind CSS | Component system and styling |
| Data fetching | TanStack Query, native `fetch` | API calls from dashboards to Django |
| Backend | Django 3.1, Django REST Framework | HTTP API and request orchestration |
| Database | MongoDB via PyMongo (`djongo` configured) | Document storage for all entities |
| Auth | PyJWT + a shared static token | Request authentication in middleware |
| Identity | `pyaadhaar` | Aadhaar Secure QR decode and verification |
| Geospatial | OpenStreetMap Nominatim + haversine | Geocoding and distance ranking |
| AI | `google-generativeai` (Gemini) | Organ donor/recipient compatibility scoring |
| Email | Gmail SMTP (`smtplib`) | Announcements and birthday mailers |

---

## How It Works

**Donor onboarding** — The donor submits details plus an Aadhaar QR payload. The backend decodes the QR, verifies name/DOB/pincode, geocodes the Aadhaar address to GeoJSON, de-duplicates by Aadhaar reference ID, and stores a verified donor document.

**Running a drive** — An agency schedules a geocoded event; donors find it via the nearby-events query and register. Recording a donation validates it, writes a donation record, **increments the agency's blood-group inventory**, and awards reward points — all in one request path.

**Blood request fulfilment** — A hospital forms a partnership with an agency through a contract request the agency accepts, then raises an SOS blood request visible to partner agencies. On dispatch, the handler checks stock, **deducts from inventory**, removes the fulfilled request, and logs the dispatch.

**Organ coordination** — On a new or updated organ request, the matcher scans other hospitals' available organs, applies hard filters (organ/blood type, age, gender), ranks by distance, and uses the Gemini LLM to score HLA/condition compatibility above a threshold. Rewards points redeem against hospital offers, with records stored on both donor and hospital and guarded against double-redemption.

---

## Getting Started

### Prerequisites
- Python 3.12 (`Backend/runtime.txt`)
- Node.js 18+ with [Bun](https://bun.sh) or npm (both lockfiles are present)
- A reachable MongoDB connection string (Atlas works)

### 1. Clone
```bash
git clone <repository-url>
cd Blood-Bank-and-Organ-Donation-System
```

### 2. Backend
```bash
cd Backend
python3 -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

The backend reads some configuration from the environment (loaded via `python-dotenv`). Create `Backend/.env`:
```env
MONGO_URL=<your-mongodb-connection-string>
JWT_SECRET=<your-jwt-secret>
JWT_ALGORITHM=HS256
```

> **Security note:** The committed `settings.py` holds hardcoded secrets (Django `SECRET_KEY`, a MongoDB URI, an SMTP app password, a static API token), and `agency_handlers.py` holds a hardcoded Gemini API key. **Rotate these and move them to environment variables before any real deployment**; `DEBUG=True` and `ALLOWED_HOSTS=["*"]` are development-only.

Run the API:
```bash
python manage.py runserver        # http://127.0.0.1:8000
```

### 3. Frontend
```bash
cd ../Frontend-React
bun install        # or: npm install
bun run dev        # or: npm run dev  -> http://localhost:5173
```

The API base URL lives in `Frontend-React/src/config.ts` (`BASE_URL`, default `http://127.0.0.1:8000`), and the backend's `CORS_ALLOWED_ORIGINS` already includes `http://localhost:5173`.

> Data init is implicit — MongoDB collections are created on first write, so no migration step is needed for application data. Admin accounts come from an `admin_users` collection and must be seeded manually.

---

## Project Structure

```
Blood-Bank-and-Organ-Donation-System/
├── Backend/                         # Django + DRF API
│   ├── Odoo_Hack_Server/            # Project config (settings, urls, wsgi/asgi)
│   ├── app/
│   │   ├── db_connection.py         # PyMongo client + database handle
│   │   ├── middleware.py            # JWT / static-token validation
│   │   ├── auth/                    # Donor, agency, hospital, admin, organ APIs
│   │   │   ├── views.py             # DRF APIViews
│   │   │   ├── urls.py              # Route table
│   │   │   └── Handlers/            # Business logic
│   │   │       ├── auth_handlers.py     # Donor onboarding, login, rewards
│   │   │       └── agency_handlers.py   # Inventory, dispatch, contracts, organ matching
│   │   └── portal/                  # User/skills/admin/email utility APIs
│   ├── requirements.txt
│   └── runtime.txt
└── Frontend-React/                  # React + Vite SPA
    └── src/
        ├── components/
        │   ├── auth/                # Login
        │   ├── dashboard/           # Donor / BloodBank / Hospital / Admin dashboards + organ forms
        │   └── ui/                  # shadcn/ui primitives
        ├── contexts/AppContext.tsx  # App state (roles + scaffolding/mock data)
        ├── config.ts                # API base URL
        └── pages/                   # Index, Campaigns, NotFound
```

---

## Technical Highlights & Impact

- **Single-request consistency for stock.** Donation recording and blood dispatch each perform their inventory mutation, record-keeping, and side effects (points, logs, request cleanup) within one handler call, keeping blood-group counts aligned with the records that justify them.
- **Verified identity at the source.** Aadhaar Secure QR decoding plus field matching ties donor records to a verified identity rather than self-declared data, with reference-ID de-duplication blocking duplicates.
- **Geospatial awareness throughout.** Donors, events, and hospitals are geocoded to GeoJSON, enabling `$near` event discovery and haversine ranking of organ matches by proximity.
- **AI-assisted, human-in-the-loop matching.** Deterministic filters narrow candidates; the Gemini LLM adds an HLA/condition compatibility score. The output is a ranked shortlist for clinicians — deliberately advisory, not an allocation decision.
- **Role-based access.** Donor, blood bank, hospital, and admin roles each get scoped frontend routes and dedicated API surfaces, with partnership gating controlling which parties can transact.

**Honest state of the project.** This started as a hackathon build and has rough edges worth flagging: donor/admin passwords are stored in plaintext (agency/hospital use unsalted SHA-256), several portal endpoints and email templates carry over branding/logic from an unrelated "skill swap" project, and SOS/emergency notifications are logged rather than delivered. These are concrete next steps, not hidden gaps.

**Verification performed.** Source was inspected end-to-end: all documented endpoints, workflows, inventory/dispatch logic, the Aadhaar and geocoding flows, and the Gemini matcher are present, and the dashboards were confirmed to call the API via `BASE_URL`. The documented commands were **not** run against live services (Django is not installed in the inspection sandbox and no MongoDB/Aadhaar/Gemini credentials were exercised), so runtime behaviour has not been validated here.
