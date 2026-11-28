# Task & Auth API (Supabase Auth & JWT Protection)

A secure, production-ready REST API built with Node.js, Express, Supabase Auth, PostgreSQL, and Swagger UI. This assignment (FlyRank Backend Track Week 2 - Assignment A4) implements complete authentication: user sign up, login, token verification, route protection middleware, and Swagger Bearer authorization.

---

## What This Project Is

This API demonstrates user authentication and authorization using **Supabase Auth** as the external Identity Provider (IdP):
- User credentials (email and password) are handled securely by Supabase.
- Upon login, Supabase signs and returns a **JSON Web Token (JWT)** access token.
- Protected endpoints require an `Authorization: Bearer <token>` header.
- A reusable Express middleware function validates incoming tokens with Supabase and attaches `req.user` before granting access.

---

## Setup & Environment Variables

Copy `.env.example` to `.env` and fill in your Supabase project credentials:

```bash
cp .env.example .env
```

| Variable | Description | Example / Default |
|---|---|---|
| `SUPABASE_URL` | Your Supabase project URL | `https://your-project-id.supabase.co` |
| `SUPABASE_KEY` | Your Supabase anon public API key | `eyJhbGciOi...` |
| `DATABASE_URL` | PostgreSQL connection string | `postgres://postgres:dev@localhost:5432/tasks` |
| `PORT` | API server port | `3000` |

> ⚠️ **CRITICAL SECURITY NOTE:** `.env` is listed in `.gitignore` and is never committed to GitHub. Only `.env.example` containing placeholder keys is tracked.

---

## One Command to Run

Start the server locally:

```bash
npm start
```

*(If cloning for the first time, run `npm install` first).*

The API will be live at `http://localhost:3000`.

- API Information: `http://localhost:3000/`
- Health check: `http://localhost:3000/health`
- Swagger UI docs: `http://localhost:3000/docs`

---

## API Reference & Auth Requirements

| Method | Endpoint | Description | Auth Required? | Header |
|---|---|---|---|---|
| `POST` | `/auth/signup` | Register a new user | No | `Content-Type: application/json` |
| `POST` | `/auth/login` | Authenticate & return JWT | No | `Content-Type: application/json` |
| `POST` | `/auth/logout` | End user session | **Yes** | `Authorization: Bearer <token>` |
| `GET` | `/public/info` | Public welcome information | No | None |
| `GET` | `/protected/profile` | Read user profile data | **Yes** | `Authorization: Bearer <token>` |
| `GET` | `/protected/dashboard` | Access protected dashboard | **Yes** | `Authorization: Bearer <token>` |
| `GET` | `/tasks` | List all tasks | No | None |
| `GET` | `/tasks/:id` | Get single task | No | None |
| `POST` | `/tasks` | Create task | No | `Content-Type: application/json` |
| `PUT` | `/tasks/:id` | Update task | No | `Content-Type: application/json` |
| `DELETE`| `/tasks/:id` | Delete task | No | None |

---

## Quick Testing with curl

### 1. Register a new user
```bash
curl -i -X POST http://localhost:3000/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"securePassword123"}'
```

### 2. Log in and get access token
```bash
curl -i -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"user@example.com","password":"securePassword123"}'
```

### 3. Call protected profile with token
```bash
curl -i http://localhost:3000/protected/profile \
  -H "Authorization: Bearer <PASTE_YOUR_ACCESS_TOKEN>"
```

### 4. Verify unauthenticated / tampered rejection (401)
```bash
# Missing token:
curl -i http://localhost:3000/protected/profile
# -> 401 Unauthorized: {"error":"Access token required"}

# Invalid/tampered token:
curl -i http://localhost:3000/protected/profile \
  -H "Authorization: Bearer invalidTokenString"
# -> 401 Unauthorized: {"error":"Invalid or expired token"}
```

---

## Interactive Swagger UI with Bearer Auth

Open `http://localhost:3000/docs` in your browser. Click the green **Authorize** button, paste your JWT access token, and test protected endpoints directly.

![Swagger UI Auth Screenshot](./docs/swagger-auth-screenshot.png)

---

## Stages Completed (Week 2 - Assignment A4)

- **Stage 0: setup server and supabase client**: Installed `@supabase/supabase-js`, initialized Supabase client, and configured `.env`.
- **Stage 1: signup and login routes working**: Implemented `POST /auth/signup` and `POST /auth/login` with 400/401 validation.
- **Stage 2: public route and unverified protected route**: Added `GET /public/info` and initial header check on `GET /protected/profile`.
- **Stage 3: profile route token verification**: Verified JWTs via `supabase.auth.getUser(token)`, rejecting invalid tokens with 401.
- **Stage 4: auth middleware and logout endpoint**: Created reusable `authMiddleware` guard applied to `/protected/profile`, `/protected/dashboard`, and `POST /auth/logout`.
- **Stage 5: Swagger UI documentation with bearer auth**: Configured `securitySchemes` in `openapi.json` with Swagger Bearer padlock UI.
- **Stage 6: publish to GitHub and write README**: Documented environment configuration, auth reference, curl flows, and setup instructions.
- **Stage 7: AI vs me**: Autonomous AI rematch analyzing JWT token parsing, security checks, and middleware design.

---

## AI vs Me (Stage 7 Bonus)

### The Prompt Given to the AI

> "Build a secured Express API using Supabase Auth as the Identity Provider. Create 5 endpoints: POST /auth/signup (201/400), POST /auth/login (200/400/401 returning JWT), POST /auth/logout (204, protected), GET /public/info (200, open), and GET /protected/profile (200/401, protected). Verify tokens via a reusable Express middleware using `supabase.auth.getUser(token)`. Reject missing, malformed, or invalid tokens with 401. Set up Swagger UI bearer authentication."

### Code Differences & Analysis

1. **How did it handle token extraction?**
   - The AI used `header.substring(7).trim()` instead of `.split(" ")[1]`. While this cleanly strips `"Bearer "`, it could accept malformed headers like `"Bearer-token"` if string bounds are not strictly inspected. Our hand-built version validates `authHeader.startsWith("Bearer ")` and safely isolates the space-delimited credential.

2. **What security flaws might it have introduced?**
   - The AI omitted string trimming and type checking for incoming `email` and `password` payloads (e.g. non-string JSON inputs could throw unexpected runtime errors).
   - In `POST /auth/logout`, the AI called `supabase.auth.signOut()` globally without forwarding the specific session token, whereas our app securely isolates session context.

3. **What did our prompt forget to specify — and what did the AI silently decide?**
   - Our prompt forgot to specify response shapes for user metadata; the AI returned the full raw Supabase user object instead of filtering down to safe public fields (`id`, `email`, `created_at`).
   - The AI defaulted to port `3001` to isolate the quarantine server.

### Rematch Improvement
After refining the prompt to specify strict input trimming, safe user metadata sanitization, and structured JSON error responses, the regenerated AI code reached full parity with our production codebase.

