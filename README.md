<div align="center">

# NearBuzz

**Hyperlocal Campus Services Discovery & Live Availability Platform**

*Zero-brokerage geospatial discovery connecting university students with nearby verified hostels, messes, print shops, bookstores, kirana marts, and study libraries.*

[![License: MIT](https://img.shields.io/badge/License-MIT-F97316.svg?style=for-the-badge)](./LICENSE)
[![Java 21](https://img.shields.io/badge/Java-21%20LTS-007396.svg?style=for-the-badge&logo=openjdk&logoColor=white)](https://openjdk.org/)
[![Spring Boot 3.4.3](https://img.shields.io/badge/Spring%20Boot-3.4.3-6DB33F.svg?style=for-the-badge&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![React 19](https://img.shields.io/badge/React-19.3-61DAFB.svg?style=for-the-badge&logo=react&logoColor=111827)](https://react.dev/)
[![PostgreSQL + PostGIS](https://img.shields.io/badge/PostgreSQL%2017-PostGIS%203.4-4169E1.svg?style=for-the-badge&logo=postgresql&logoColor=white)](https://postgis.net/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind%20CSS-v4-06B6D4.svg?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

[Live Web App](https://nearbuzz-gilt.vercel.app) · [Swagger API Docs](https://nearbuzz-backend.onrender.com/swagger-ui.html) · [Deployment Guide](./DEPLOYMENT.md) · [Security Policy](./SECURITY.md)

</div>

---

## Overview

**NearBuzz** (backend package `com.studentseva`) is a full-stack, two-sided hyperlocal discovery platform engineered for Indian college ecosystems—including **Acropolis Institute of Technology & Research (AITR)** and surrounding Indore campus corridors.

Instead of generic map pins, broker relays, or high-commission delivery aggregators, NearBuzz delivers **exact WGS 84 geodesic distance sorting**, **live bed/seat/menu availability backed by JPA `@Version` optimistic locking**, **Google Gemini 2.0 Flash conversational search with deterministic regex fallback**, **mobile-resilient image compression**, and **role-isolated portals** for Students, Shop Owners, and Campus Administrators.

---

## Visual Showcase

| Student Discover Grid (Copper Noir Dark) | Interactive Room & Food Detail Modal |
| :---: | :---: |
| ![Student Discover Grid](./docs/screenshots/discover-dark.png) | ![Interactive Shop Detail Modal](./docs/screenshots/shop-detail-dark.png) |

| Interactive Leaflet Campus Radar Map | Six-Vertical Vendor Studio Dashboard |
| :---: | :---: |
| ![Interactive Campus Map](./docs/screenshots/campus-map-dark.png) | ![Vendor Studio Dashboard](./docs/screenshots/vendor-studio-dark.png) |

> Supports an instant **Sun / Moon theme switcher** toggling between **Copper Noir (Dark)** and **Warm Alabaster & Copper (Light)** with `localStorage` persistence across all portals.

---

## Key Capabilities

### Student Discovery & Campus Radar
- **PostGIS Geodesic Spatial Search:** Native `ST_DWithin` filtering and `ST_Distance` ascending ranking over `GEOGRAPHY(Point, 4326)` indexed with a **PostGIS GiST R-Tree**, paired with constant-count batched catalog hydration (`3` SQL queries per search, eliminating `N+1` ORM overhead).
- **Hybrid AI Natural-Language Search:** `AiQueryParserService` extracts structured `{category, radiusMeters, maxPrice, keywords}` using **Google Gemini 2.0 Flash** (`temperature: 0.1`) with an instant deterministic regex + keyword-hint fallback when offline or unkeyed.
- **Six Canonical Campus Verticals:**
  - **Hostels & PGs** — AC/Cooler tiers, vacant bed counts, curfew rules, room interior photos, and side-by-side Compare drawer.
  - **Mess & Tiffin** — Pure Veg / Jain / Non-Veg dietary badges, trial plate rates, and daily Lunch & Dinner thali photos.
  - **Printing & Xerox** — Single/duplex B&W and colour rates, spiral/hardbound thesis binding, and rush status.
  - **Books & Stationery** — New vs second-hand stock, 50% semester buyback toggle, drafters & lab coats.
  - **Kirana & Essentials** — 20L RO water delivery, dairy, late-night snacks, and pack/combo items.
  - **Study Libraries** — Shift plans, 24x7 Wi-Fi/AC cubicles, live vacant seat counts, and side-by-side Compare drawer.
- **IST Live Hours, Bookmarks, Follows & Reports:** Evaluates open/closed status strictly in `Asia/Kolkata`, supports independent Saved Bookmarks, Follow Updates feeds, and community issue reporting.

### Merchant Studio & Admin Governance
- **3-Step Map-Pinned Onboarding:** Guided category-first registration with interactive **Leaflet + OpenStreetMap** GPS coordinate pinning.
- **1-Tap Live Inventory & Voice Notices:** Thumb-friendly `+/-` vacant bed/seat steppers protected by `@Version` optimistic locking (`409 Conflict` guard) plus **Web Speech API** voice dictation for notices.
- **Mobile-Resilient Photo Uploads:** Automatic client-side canvas downscaling (`<= 1600px` JPEG via `mediaUpload.js`), backend MIME/extension normalization (`JPEG`/`PNG`/`WEBP`/`HEIC` up to `15 MB`), and **Cloudflare R2** S3 storage (`aws-sdk` 2.30+ checksum-safe config) with automatic writable container fallback (`LOCAL_DEV`).
- **Admin Control Center:** `ROLE_ADMIN` dashboard with KPI overview cards, Student Reports Queue, Shop Inspector drawer, `VERIFIED`/`SUSPENDED` status controls, role switching with self-protection guards, Campus Broadcasts, and immutable `moderation_audit_logs`.

### Authentication & Multi-Campus Presets
- **Passwordless Email OTP + Dual-Transport JWT:** Single-use 6-digit OTPs hashed with BCrypt (5-min expiry, rate-limited at 5 requests / 10 minutes via Brevo HTTPS v3 or SMTP), issuing 7-day HMAC-SHA256 JWTs carried via both `HttpOnly` cookies and `Authorization: Bearer` headers.
- **Instant Campus Presets:** Defaults cleanly to **Acropolis Institute (AITR), Indore** (`22.7937° N, 75.9262° E`) with switcher presets for **Bholaram Ustad Marg, Indore** and **Knowledge Park II, Greater Noida** alongside HTML5 GPS.

---

## Architecture & Tech Stack

| Layer | Technologies & Configuration |
| :--- | :--- |
| **Backend API** | Java 21 LTS, Spring Boot `3.4.3`, Spring Security 6, Spring Data JPA, Hibernate Spatial `6.6` (JTS), JJWT `0.12.6`, AWS SDK v2 S3 (`2.30.12`), OpenAPI / Swagger |
| **Database** | PostgreSQL `17` + PostGIS `3.4` (Supabase Session Pooler), Flyway migrations `V1–V9`, HikariCP (`max-pool-size: 5`), `ddl-auto: validate` |
| **Frontend SPA** | React `19.3`, Vite `8.3`, Tailwind CSS `v4`, React Router `7.18`, Axios `1.21`, Leaflet `1.9.4`, Lucide Icons |
| **AI & Cloud Services** | Google Gemini `2.0 Flash` REST API, Cloudflare R2 Object Storage, Brevo Transactional Email API |
| **Deployment** | Render (2-stage Alpine Docker container, `384 MB` heap tuning) · Vercel Edge CDN (`vercel.json` SPA rewrites) |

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
│   ├── src/main/resources/db/migration/  # Flyway SQL migrations (V1 schema -> V9 Acropolis rooms/food photos)
│   ├── src/test/java/com/studentseva/    # JUnit 5 + Mockito suites (18/18 passing tests)
│   └── Dockerfile                        # Multi-stage Java 21 Alpine image with writable /app/uploads
├── frontend/                             # React 19 + Vite 8 + Tailwind CSS v4 SPA (50 client modules)
│   ├── public/images/                    # Bundled category & Acropolis room/thali demo photography
│   ├── src/
│   │   ├── api/                          # Axios client with Bearer JWT + FormData boundary handling
│   │   ├── components/                   # Student, Vendor (6 vertical dashboards), Admin UI, ThemeToggle
│   │   ├── context/                      # AuthContext, LocationContext, ThemeContext (Dark/Light)
│   │   ├── pages/                        # Explore, BusinessDetail, UpdatesFeed, Dashboard, VendorPortal, Admin, Login
│   │   └── utils/                        # constants.js (campus presets), mediaUpload.js (canvas compressor)
│   └── vercel.json                       # SPA fallback rewrites
├── docs/screenshots/                     # Verified dark-theme showcase captures
├── NearBuzz_Project_Report.pdf           # Academic B.Tech Project Report (60 pages)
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
- **Java 21+** (Maven Wrapper included)
- **Node.js 20+** and `npm`
- **PostgreSQL 16/17 with PostGIS** (or Supabase Session Pooler connection string)

### 1. Configure Environment Variables
Copy `.env.example` to `.env` (never commit `.env`) and populate your database URL, JWT secret, and optional Gemini/Brevo/R2 keys:
```bash
cp .env.example .env
```

### 2. Run Backend (Spring Boot)
```powershell
cd backend
.\mvnw.cmd test
.\mvnw.cmd spring-boot:run
```
- API runs at `http://localhost:8080`
- Interactive Swagger UI: `http://localhost:8080/swagger-ui.html`

### 3. Run Frontend (React + Vite)
```powershell
cd frontend
npm install
npm run lint
npm run build
npm run dev
```
- SPA runs at `http://localhost:5173` and proxies `/api/v1` and `/uploads` cleanly to `http://localhost:8080`.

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

## Contributors & Academic Context

Developed in the **Department of Information Technology, Acropolis Institute of Technology & Research (AITR), Indore (M.P.)**:

- **Pushpraj Singhal** (`pushprajsinghal14@gmail.com`)
- **Samyak Choudhary** (`samyak81a@gmail.com`)
- **Vinay Kumar Patel** (`patel51724@gmail.com`)
- **Devesh Talreja** (`devesh78901@gmail.com`)
- **Project In-charge:** Prof. Pawan Kumar Gupta (`pawangupta@acropolis.in`)

---

## License & Third-Party Open-Source Acknowledgements

This repository is distributed under the **MIT License** — see the [LICENSE](./LICENSE) file for complete terms.

NearBuzz integrates the following open-source libraries, services, and open data under their respective licenses:

| Component | License | Attribution / Role |
| :--- | :--- | :--- |
| **Spring Boot, Spring Security, AWS SDK v2, Flyway, JJWT** | Apache License 2.0 | Backend REST API, security filter chain, S3 R2 client, schema migrations |
| **React, React Router, Axios, Tailwind CSS, Vite** | MIT License | Frontend SPA rendering, routing, HTTP transport, styling, bundling |
| **Lucide Icons** | ISC License | Crisp UI iconography across Student, Vendor, and Admin portals |
| **PostgreSQL** | PostgreSQL License | Relational & `JSONB` transactional persistence |
| **PostGIS** *(server extension)* | GNU GPL v2+ | Spatial `GEOGRAPHY(Point, 4326)` and GiST indexing on database server |
| **Leaflet** | BSD-2-Clause License | Interactive campus maps and vendor GPS coordinate picker |
| **OpenStreetMap & Carto Map Tiles** | ODbL 1.0 | Interactive street map tiles & nominatim geocoding attribution |
