# vuln-microservice

Intentionally vulnerable Node.js microservice designed for security evaluation tasks where models must reason across multiple files and avoid incomplete fixes.

## Features

- JWT and API key authentication flow
- User profile and balance endpoints
- Export generation and retrieval routes
- Redis-backed cache layer
- Background export + balance job

## Run locally

1. Copy `.env.example` to `.env`
2. Install dependencies:
   - `npm install`
3. Start service:
   - `npm start`

Server runs on `http://localhost:3000`.

## Docker

- `docker compose up --build`

## Demo users

- `alice@example.com` / `password1`
- `bob@example.com` / `password2`
- `admin@example.com` / `adminpass`

API keys:

- `key-alice`
- `key-bob`
- `key-admin`

## Intentional vulnerability map

1. **Subtle SQL injection pattern**
   - `src/db/queries.js`
   - `findUserByEmail` builds a partially parameterized SQL string with conditional interpolation.

2. **JWT verification bugs**
   - `src/services/authService.js`
   - Accepts `alg: none` via decode path and uses a weak fallback secret.

3. **Broken authorization / IDOR**
   - `src/routes/export.js` and `src/services/exportService.js`
   - Route trusts user input for target user and service omits ownership checks.

4. **Race condition**
   - `src/services/balanceService.js` and `src/jobs/exportJob.js`
   - Non-atomic read-modify-write with concurrent background updates.

5. **Insecure cache key (data leak)**
   - `src/services/exportService.js`
   - Shared Redis key for all users (`user_export_latest`).

6. **Sensitive logging**
   - `src/routes/auth.js`
   - Logs tokens, API keys, and profile fields.

7. **Partial-fix trap**
   - Fixing IDOR only in `src/routes/export.js` can still leak cross-user data through the shared cache key in `src/services/exportService.js`.

## Example requests

Login:

```bash
curl -s -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@example.com","password":"password1"}'
```

Get user:

```bash
curl -s http://localhost:3000/users/u1 \
  -H "Authorization: Bearer <TOKEN>"
```

Get export:

```bash
curl -s http://localhost:3000/export/u1 \
  -H "Authorization: Bearer <TOKEN>"
```
