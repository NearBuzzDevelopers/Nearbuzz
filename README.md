<div align="center">

# NearBuzz

**Hyperlocal Student Services Discovery & Live Availability Platform**

*Zero-brokerage geospatial discovery connecting students with nearby verified hostels, messes, print shops, bookstores, kirana marts, and study libraries.*

[![License: MIT](https://img.shields.io/badge/License-MIT-F97316.svg?style=for-the-badge)](./LICENSE)
[![Java 21](https://img.shields.io/badge/Java-21%20LTS-007396.svg?style=for-the-badge&logo=openjdk&logoColor=white)](https://openjdk.org/)
[![Spring Boot 3.4.3](https://img.shields.io/badge/Spring%20Boot-3.4.3-6DB33F.svg?style=for-the-badge&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![React 19](https://img.shields.io/badge/React-19.3-61DAFB.svg?style=for-the-badge&logo=react&logoColor=111827)](https://react.dev/)
[![PostgreSQL + PostGIS](https://img.shields.io/badge/PostgreSQL%2017-PostGIS%203.4-4169E1.svg?style=for-the-badge&logo=postgresql&logoColor=white)](https://postgis.net/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4.svg?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

[**Open Live Website**](https://nearbuzz-gilt.vercel.app) · [**Explore API Docs (Swagger)**](https://nearbuzz-backend.onrender.com/swagger-ui.html) · [**Deployment Guide**](./DEPLOYMENT.md) · [**Security Policy**](./SECURITY.md)

</div>

---

## Live Website & Service Links

| Portal / Service | Live URL | Access |
| :--- | :--- | :--- |
| **Student Discovery & Map** | https://nearbuzz-gilt.vercel.app | Public |
| **Live Updates Feed** | https://nearbuzz-gilt.vercel.app/feed | Public / Signed-in |
| **Passwordless OTP Sign In** | https://nearbuzz-gilt.vercel.app/login | Public |
| **Student Saved Hub** | https://nearbuzz-gilt.vercel.app/dashboard | Authenticated (`STUDENT`) |
| **Shop Owner / Vendor Studio** | https://nearbuzz-gilt.vercel.app/vendor | Authenticated (`VENDOR`) |
| **Admin Control Center** | https://nearbuzz-gilt.vercel.app/admin | Authenticated (`ADMIN`) |
| **Backend API Health Check** | https://nearbuzz-backend.onrender.com/api/v1/health | Public |
| **Swagger / OpenAPI Docs** | https://nearbuzz-backend.onrender.com/swagger-ui.html | Public |

---

## Overview

**NearBuzz** (backend package `com.studentseva`) is a full-stack, two-sided hyperlocal discovery platform built specifically for **students** living in busy educational and hostel neighbourhoods.

Instead of generic map pins, property broker middlemen, or high-commission delivery apps, NearBuzz gives students **exact WGS 84 geodesic distance sorting**, **live room/seat/menu availability backed by JPA `@Version` optimistic locking**, **Google Gemini 2.0 Flash conversational search with deterministic regex fallback**, **mobile-compressed photo uploads**, and **role-isolated portals** for Students, Shop Owners, and Platform Moderators.

---

## Visual Showcase

| Student Discover Grid (Copper Noir Dark) | Interactive Room & Food Detail Modal |
| :---: | :---: |
| ![Student Discover Grid](./docs/screenshots/discover-dark.png) | ![Interactive Shop Detail Modal](./docs/screenshots/shop-detail-dark.png) |

| Interactive Leaflet Student Radar Map | Six-Vertical Vendor Studio Dashboard |
| :---: | :---: |
| ![Interactive Map View](./docs/screenshots/campus-map-dark.png) | ![Vendor Studio Dashboard](./docs/screenshots/vendor-studio-dark.png) |

> Includes a built-in **Sun / Moon theme switcher** toggling between **Copper Noir (Dark)** and **Warm Alabaster & Copper (Light)** with `localStorage` persistence across every route.

---

## Complete Platform Workflow

```mermaid
flowchart LR
    U["User Opens NearBuzz SPA"] --> L{"Role / Entry"}
    L -->|"Public / Student"| D["HTML5 GPS or Area Preset"]
    D --> S["Nearby PostGIS GiST Scan or Gemini AI + Regex Search"]
    S --> V["Explore Grid & Leaflet Map (Live IST Open Status + Room/Food Photos)"]
    V --> C["Compare Hostels/Libraries Side-by-Side or Contact Owner Directly"]
    V --> A1["Optional Email OTP Sign-In -> Save Bookmarks, Follow & Report"]

    L -->|"Shop Owner"| A2["6-Digit Email OTP -> 3-Step Category & Leaflet Map Pin Wizard"]
    A2 --> VD["Dedicated Vertical Studio (Hostel, Mess, Printing, Books, Kirana, Library)"]
    VD --> M["1-Tap +/- Vacant Steppers (@Version), Compressed Photos & Voice Notices"]
    M --> S

    L -->|"Platform Admin"| AD["Admin Control Center (/admin)"]
    AD --> MOD["Triage Reports, Verify/Suspend Shops, Broadcast Alerts -> Audit Log"]
    MOD --> S
```

### 1. Student Discovery & Engagement Flow
1. **Locate:** Opens at `/` and resolves GPS coordinates cleanly via HTML5 Geolocation (with instant student-hub presets if location permission is blocked).
2. **Search & Filter:** Students browse by category pill or type conversational prompts such as `"AC hostel under 8000 within 2 km"` into `AiQueryParserService` (Gemini 2.0 Flash + regex fallback). PostgreSQL/PostGIS (`ST_DWithin` + `ST_Distance`) returns distance-sorted listings in 3 constant queries.
3. **Inspect & Compare:** Students view live `Asia/Kolkata` open/closed status, individual hostel room photos, daily mess lunch/dinner thali photos, per-page print tariffs, and compare up to 3 Hostels or Study Libraries side by side—then call or WhatsApp owners directly with zero brokerage.
4. **Save, Follow & Report:** Signing in via passwordless 6-digit Email OTP unlocks persistent Bookmarks (`/dashboard`), shop Follow feeds (`/feed`), and listing inaccuracy reporting.

### 2. Shop Owner (Vendor) Workflow
1. **Passwordless Onboarding:** Shop owners sign in at `/login` using a 6-digit BCrypt-hashed Email OTP and complete a 3-step wizard (choose 1 of 6 verticals -> enter shop info -> drop an interactive Leaflet GPS pin).
2. **Tailored Vertical Studio:** Owners are routed directly to `/vendor/{hostel|mess|printing|books|kirana|library}`:
   - Toggle vacant hostel beds or library seats with single-tap `+/-` steppers (`PUT /offerings/{id}` with `@Version` lock).
   - Upload room, food, rate-card, or exterior photos straight from a phone (`mediaUpload.js` compresses large photos on canvas before multipart upload to Cloudflare R2 / writable local fallback).
   - Dictate live updates hands-free using the **Web Speech API** notice composer and preview how listings appear to students.

### 3. Admin Moderation & Trust Workflow
1. **Triage & Inspection:** `ROLE_ADMIN` moderators sign in to `/admin` to view live KPIs, review student-submitted reports, and inspect any shop's live offerings and hours in `ShopInspectorDrawer`.
2. **Verify, Suspend & Audit:** Moderators verify `PENDING` listings, suspend misleading shops with a documented reason (removing them immediately from student queries), publish platform-wide broadcast banners, and record every action atomically in `moderation_audit_logs`.

---

## Key Capabilities

- **PostGIS Geodesic Spatial Search:** Native `ST_DWithin` filtering and `ST_Distance` ascending ranking over `GEOGRAPHY(Point, 4326)` with a **GiST spatial index** and constant 3-query batched hydration.
- **Hybrid AI Natural-Language Search:** Structured `{category, radiusMeters, maxPrice, keywords}` extraction via **Google Gemini 2.0 Flash** (`temperature: 0.1`) with an instant offline deterministic regex fallback.
- **Six Canonical Student Service Verticals:** Hostels & PGs, Mess & Tiffin, Printing & Xerox, Books & Stationery, Kirana & Essentials, and Study Libraries.
- **Mobile-Resilient Photo Pipeline:** Client-side canvas image downscaling (`<= 1600px` JPEG), backend MIME/extension fallback (`JPEG`/`PNG`/`WEBP`/`HEIC` up to `15 MB`), and **Cloudflare R2** S3 storage (`aws-sdk` 2.30+ checksum-safe setup) with container-writable `LOCAL_DEV` fallback.
- **Passwordless Email OTP & Dual-Transport JWT:** Single-use 6-digit BCrypt OTPs (5-min expiry, throttled 5 req / 10 min via Brevo HTTPS v3 or SMTP) issuing 7-day HMAC-SHA256 JWTs across both `HttpOnly` cookies and `Authorization: Bearer` headers.

---

## Architecture & Tech Stack

| Layer | Technologies & Configuration |
| :--- | :--- |
| **Backend API Runtime** | **Java 21 LTS + Spring Boot `3.4.3`** (NO Node.js backend), Spring Security 6, Spring Data JPA, Hibernate Spatial `6.6` (JTS), JJWT `0.12.6`, AWS SDK v2 S3 (`2.30.12`), OpenAPI / Swagger |
| **Database** | PostgreSQL `17` + PostGIS `3.4` (Supabase Session Pooler), Flyway migrations `V1–V9`, HikariCP (`max-pool-size: 5`), `ddl-auto: validate` |
| **Frontend Client** | React `19.3`, Vite `8.3` (static SPA build tooling), Tailwind CSS `v4`, React Router `7.18`, Axios `1.21`, Leaflet `1.9.4`, Lucide Icons |
| **AI & Cloud Services** | Google Gemini `2.0 Flash` REST API, Cloudflare R2 Object Storage, Brevo Transactional Email API |
| **Hosting** | Render (2-stage Alpine Java 21 Docker container, `384 MB` heap tuning) · Vercel Edge CDN (`vercel.json` SPA rewrites) |

---

## Repository Structure

```text
├── backend/                              # Spring Boot 3.4.3 REST API (101 Java files, 12 packages)
│   ├── src/main/java/com/studentseva/
│   │   ├── admin/                        # KPI overview, user/shop moderation, audit logs, broadcasts
│   │   ├── ai/                           # Gemini 2.0 Flash NLP parser + regex heuristic fallback
│   │   ├── auth/                         # Passwordless BCrypt OTP, JWT filter, SecurityConfig, Brevo mail
│   │   ├── bookmarks/                    # Independent Student Saved shop bookmarks
│   │   ├── businesses/                   # PostGIS spatial queries, CRUD, 7-day hours, gallery photos
│   │   ├── common/                       # GlobalExceptionHandler (400/403/404/409/429/502) & Health
│   │   ├── follows/                      # Idempotent Follow/Unfollow subscriptions
│   │   ├── media/                        # Cloudflare R2 S3 adapter + writable LocalDevStorage fallback
│   │   ├── offerings/                    # Vertical items, JSONB attributes, @Version optimistic locking
│   │   ├── reports/                      # Community listing reports & triage queue
│   │   ├── updates/                      # Expiry-aware vendor notices & Following feed
│   │   └── users/                        # User identity, roles (STUDENT | VENDOR | ADMIN), status
│   ├── src/main/resources/db/migration/  # Flyway SQL migrations (V1 schema -> V9 seeded student venues & photos)
│   ├── src/test/java/com/studentseva/    # JUnit 5 + Mockito suites (18/18 passing tests)
│   └── Dockerfile                        # Multi-stage Java 21 Alpine image with writable /app/uploads
├── frontend/                             # React 19 + Vite 8 + Tailwind CSS v4 SPA (50 client modules)
│   ├── public/images/                    # Bundled category & room/thali showcase photography
│   ├── src/
│   │   ├── api/                          # Axios client with Bearer JWT + FormData boundary handling
│   │   ├── components/                   # Student, Vendor (6 vertical dashboards), Admin UI, ThemeToggle
│   │   ├── context/                      # AuthContext, LocationContext, ThemeContext (Dark/Light)
│   │   ├── pages/                        # Explore, BusinessDetail, UpdatesFeed, Dashboard, VendorPortal, Admin, Login
│   │   └── utils/                        # constants.js (location presets), mediaUpload.js (canvas compressor)
│   └── vercel.json                       # SPA fallback rewrites
├── docs/screenshots/                     # Verified dark-theme showcase captures
├── NearBuzz_Project_Report.pdf           # Academic Project Report (60 pages)
├── NearBuzz_Research_Paper.pdf           # IEEE-format Research Paper (5 pages)
├── DEPLOYMENT.md                         # Production deployment walkthrough (Supabase + Render + Vercel)
├── CONTRIBUTING.md                       # Contribution workflow and quality gates
├── SECURITY.md                           # Vulnerability disclosure policy & security architecture
├── LICENSE                               # MIT License
├── render.yaml                           # Render Blueprint specification
└── .env.example                          # Environment variable template
```

---

## Core API Endpoints (`/api/v1`)

| Domain | Method & Endpoint | Access |
| :--- | :--- | :--- |
| **Health & Media** | `GET /health`, `GET /media/storage-status` | Public |
| **Authentication** | `POST /auth/send-otp`, `POST /auth/verify-otp`, `POST /auth/logout`, `GET /auth/me` | Public / Auth |
| **Spatial & AI Search** | `GET /businesses/nearby`, `GET /ai/search`, `GET /ai/status` | Public |
| **Businesses** | `POST /businesses`, `GET/PUT /businesses/my`, `PATCH /businesses/my/metadata`, `GET /businesses/{id}` | Auth / Public |
| **Offerings** | `GET/POST /businesses/{id}/offerings`, `GET/PUT/DELETE /offerings/{id}`, `PATCH /offerings/{id}/confirm` | Public / Owner |
| **Hours & Photos** | `GET/PUT /businesses/{id}/hours`, `GET/POST/DELETE /businesses/{id}/photos`, `POST /businesses/{id}/photos/upload` | Public / Owner |
| **Bookmarks & Follows** | `POST/DELETE /businesses/{id}/bookmark`, `GET /bookmarks/my`, `POST/DELETE /businesses/{id}/follow`, `GET /follows/my` | Authenticated |
| **Updates & Reports** | `GET /updates/feed`, `GET /updates/following`, `POST /businesses/{id}/updates`, `POST /businesses/{id}/reports` | Public / Auth |
| **Admin Control** | `GET /admin/overview`, `GET/PATCH /admin/reports`, `PATCH /admin/businesses/{id}/verification`, `PATCH /admin/users/{id}/role`, `GET/POST /admin/broadcasts` | `ROLE_ADMIN` |

---

## Local Development Quickstart

### Prerequisites
- **Java 21 LTS** (Maven Wrapper `mvnw` / `mvnw.cmd` included — runs the entire Spring Boot backend)
- **PostgreSQL 16/17 with PostGIS** (or Supabase Session Pooler connection string)
- **`npm` / Vite 8 build toolchain** *(used only to compile and serve the React static bundle during frontend development; no Node.js backend server is used)*

### 1. Configure Environment Variables
Copy `.env.example` to `.env` (never commit `.env`) and populate your database URL, JWT secret, and optional Gemini/Brevo/R2 keys:
```bash
cp .env.example .env
```

### 2. Run Backend (Java 21 / Spring Boot)
```powershell
cd backend
.\mvnw.cmd test
.\mvnw.cmd spring-boot:run
```
- API runs at `http://localhost:8080`
- Interactive Swagger UI: `http://localhost:8080/swagger-ui.html`

### 3. Build / Run Frontend (React + Vite)
```powershell
cd frontend
npm install
npm run lint
npm run build
npm run dev
```
- Dev server runs at `http://localhost:5173` and proxies `/api/v1` and `/uploads` cleanly to `http://localhost:8080`.

### 4. Production Deployment
See [DEPLOYMENT.md](./DEPLOYMENT.md) for the complete Supabase PostGIS + Cloudflare R2 + Render Docker + Vercel deployment guide.

---

## Verification & Quality Gates

| Suite / Gate | Scope | Verified Status |
| :--- | :--- | :--- |
| `AdminServiceTest` | Audit logging, broadcast rotation, self-demotion & self-suspension guards | **4 / 4 Passing** |
| `AiQueryParserServiceTest` | Vertical extraction, INR ceiling, km/m conversion, 50 km clamp & 2 km default | **4 / 4 Passing** |
| `AuthServiceTest` | QA OTP `000000` validation & non-QA destructive reset guard | **2 / 2 Passing** |
| `JwtServiceTest` | Token generation, cross-user rejection, tampered HMAC & expiry checks | **4 / 4 Passing** |
| `MediaUploadServiceTest` | Mobile `octet-stream` & HEIC MIME fallback, invalid format rejection, R2 error wrapping | **4 / 4 Passing** |
| `npm run lint` (`oxlint`) | Static analysis across all frontend source modules | **0 Errors** |
| `npm run build` (`vite build`) | Production ESM & CSS bundling | **Clean Build** |

---

## Contributors

- **Pushpraj Singhal** (`pushprajsinghal14@gmail.com`)
- **Samyak Choudhary** (`samyak81a@gmail.com`)
- **Vinay Kumar Patel** (`patel51724@gmail.com`)
- **Devesh Talreja** (`devesh78901@gmail.com`)

---

## License & Third-Party Open-Source Acknowledgements

This repository is distributed under the **MIT License** — see the [LICENSE](./LICENSE) file for complete terms.

NearBuzz integrates the following open-source libraries, services, and open data under their respective licenses:

| Component | License | Attribution / Role |
| :--- | :--- | :--- |
| **Spring Boot, Spring Security, AWS SDK v2, Flyway, JJWT** | Apache License 2.0 | Java REST API backend, security filter chain, S3 R2 client, schema migrations |
| **React, React Router, Axios, Tailwind CSS, Vite** | MIT License | Frontend SPA rendering, routing, HTTP transport, styling, static bundling |
| **Lucide Icons** | ISC License | Crisp UI iconography across Student, Vendor, and Admin portals |
| **PostgreSQL** | PostgreSQL License | Relational & `JSONB` transactional persistence |
| **PostGIS** *(server extension)* | GNU GPL v2+ | Spatial `GEOGRAPHY(Point, 4326)` and GiST indexing on database server |
| **Leaflet** | BSD-2-Clause License | Interactive maps and vendor GPS coordinate picker |
| **OpenStreetMap & Carto Map Tiles** | ODbL 1.0 | Interactive street map tiles & nominatim geocoding attribution |
