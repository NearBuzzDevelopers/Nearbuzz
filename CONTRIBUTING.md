# Contributing to NearBuzz

Thank you for your interest in contributing to **NearBuzz**! Follow these guidelines to keep the codebase clean, tested, and deployable.

## Development Workflow

1. Fork the repository and create a feature branch from `main`:
   ```bash
   git checkout -b feat/your-feature-name
   ```
2. Configure environment variables using [`.env.example`](./.env.example) (never commit `.env` or secret credentials).
3. Keep database changes append-only: add a new versioned SQL file in `backend/src/main/resources/db/migration/` (next after `V9`) rather than editing already-applied Flyway migrations.
4. Keep backend and frontend quality gates green before opening a Pull Request:
   ```powershell
   # Backend JUnit 5 suite
   cd backend
   .\mvnw.cmd test

   # Frontend static lint & Vite production build
   cd ..\frontend
   npm run lint
   npm run build
   ```

## Code Standards

- **Backend (Java 21 / Spring Boot):** Keep controllers thin, enforce authorization & optimistic locking (`@Version`) in services, and preserve parameterized queries.
- **Frontend (React 19 / Tailwind CSS 4):** Share helpers (e.g., `src/utils/mediaUpload.js`, `src/utils/constants.js`), ensure responsive touch targets (`>= 44px`), and verify both **Copper Noir (Dark)** and **Warm Alabaster (Light)** themes.

## Licensing

By submitting a contribution, you agree that your work will be licensed under the project's [MIT License](./LICENSE).
