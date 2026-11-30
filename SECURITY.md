# Security Policy

## Supported Versions

| Version | Supported |
| --- | --- |
| `main` (v1.x) | :white_check_mark: Active |

## Reporting a Vulnerability

If you discover a security vulnerability (for example, an authentication bypass, JWT validation issue, unauthorized data mutation, or exposed credential), please **do not open a public GitHub issue**.

Instead, report it privately to the project maintainers:

- **Maintainer Contact:** `patel51724@gmail.com` / `devesh78901@gmail.com`
- **Include:** Steps to reproduce, affected endpoint or file path, and potential impact.

We aim to acknowledge reports within 48 hours and release a verified fix promptly.

## Built-In Security Controls

- **Passwordless Authentication:** 6-digit OTPs hashed with BCrypt, 5-minute TTL, and sliding-window throttling (`5` attempts / `10` minutes).
- **Stateless Session Tokens:** 7-day HMAC-SHA256 JWTs (`JJWT`) carried via `HttpOnly` cookie and `Authorization: Bearer` header.
- **Role-Based Access Control:** Method- and route-level enforcement for `STUDENT`, `VENDOR`, and `ADMIN` roles plus resource ownership checks.
- **Database Safety:** Parameterized native PostGIS queries (`:lat`, `:lng`, `:category`) and schema validation via Flyway (`ddl-auto=validate`).
- **Environment Hygiene:** Production secrets (`DB_PASSWORD`, `JWT_SECRET`, `R2_*`, `GEMINI_API_KEY`, `BREVO_API_KEY`) are injected via environment variables and excluded via `.gitignore`.
