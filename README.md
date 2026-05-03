# Authentication Service

Backend **REST API** for user signup with **email OTP verification**, **JWT access and refresh tokens**, and **Redis-backed** session and OTP storage. Built with **Node.js** and **Express**, persisting users in **MongoDB** and sending mail via **Nodemailer** with **Gmail OAuth2**.

---

## For your resume

**One-line summary**

> Node.js authentication microservice: email OTP verification, JWT + httpOnly cookies, refresh token rotation with Redis, MongoDB user store, and transactional HTML email via Gmail OAuth2.

**Bullet points (copy/paste)**

- Designed and implemented a **stateless-friendly auth API** with **short-lived access tokens (15m)** and **long-lived refresh tokens (7d)** stored as **httpOnly**, **Secure**, **SameSite=strict** cookies.
- Integrated **Redis** for **OTP storage** (SHA-256 hashed, TTL, max failed attempts) and **server-side refresh token validation** (hashed token per user, revocable on sign-out).
- Built **email verification flow** with **cryptographically secure OTP** generation, **HTML email templates**, and **Gmail OAuth2** (Nodemailer).
- Modeled users in **MongoDB** (Mongoose) with verification status; structured the codebase with **routes, controllers, services, middleware**, and **centralized JSON responses**.
- Containerized **Redis** with **Docker Compose** (persistent volume, AOF) for local development parity.

**Skills / keywords to tag**

`Node.js` · `Express` · `REST API` · `JWT` · `Redis` · `MongoDB` · `Mongoose` · `Nodemailer` · `OAuth2` · `Docker Compose` · `Cookie-based auth` · `OTP` · `Email verification`

---

## Features

| Area | What it does |
|------|----------------|
| **Signup** | Creates user by email; rejects duplicates; sends OTP email. |
| **Verify email** | Validates OTP; marks user verified; issues JWTs; sets cookies. |
| **Resend OTP** | New OTP for unverified users; clears previous OTP state. |
| **Refresh token** | Validates refresh token + Redis record; issues new access token cookie. |
| **Sign out** | Deletes refresh token from Redis; clears auth cookies. |

**Security-related behavior**

- OTPs and refresh tokens are **not stored in plain text** in Redis (hashed with SHA-256).
- OTP verification enforces a **maximum number of failed attempts** before requiring a new OTP.
- Tokens in cookies use **httpOnly** to reduce XSS risk; **SameSite=strict** and **Secure** are set (use **HTTPS** in production).

---

## Tech stack

| Layer | Technology |
|-------|------------|
| Runtime | Node.js |
| Framework | Express 5 |
| Database | MongoDB (Mongoose) |
| Cache / session store | Redis (via `redis` npm client) |
| Auth | `jsonwebtoken` |
| Email | `nodemailer`, Gmail OAuth2 |
| HTTP logging | `morgan` |
| Cookies | `cookie-parser` |
| Config | `dotenv` |
| Dev | `nodemon` (via `npm run dev`) |

---

## Project structure

```
authentication/
├── server.js                 # Entry: DB + Redis connect, listen
├── docker-compose.yml        # Redis service for local dev
├── package.json
├── src/
│   ├── app.js                # Express app, middleware, route mount, error handler
│   ├── config/
│   │   ├── db.js             # MongoDB connection
│   │   ├── env.js            # Environment validation + exported config
│   │   └── redis.js          # Redis client + connect
│   ├── controllers/
│   │   └── user.controller.js # signup, verify, resend, refresh, signout
│   ├── middlewares/
│   │   ├── auth.middleware.js # (empty — placeholder for protected routes)
│   │   └── errorMiddleware.js # Global Express error handler
│   ├── models/
│   │   └── user.model.js     # User schema (email, isVerified)
│   ├── routes/
│   │   └── user.route.js     # /api/v1/auth/* endpoints
│   ├── services/
│   │   └── email.service.js  # Nodemailer transporter (Gmail OAuth2)
│   └── utils/
│       ├── email.js          # sendEmail helper
│       ├── otpHandler.js     # OTP generation + HTML template
│       ├── otpRedis.js       # OTP get/set/verify in Redis
│       ├── responseHandler.js # success / error JSON helpers
│       ├── tokenHandler.js   # JWT sign + verify
│       └── tokenRedis.js     # Refresh token storage + verify in Redis
```

---

## API reference

Base path: **`/api/v1/auth`**

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/signup` | Body: `{ "email" }`. Creates user, sends OTP. |
| `POST` | `/verify_email` | Body: `{ "email", "otp" }`. Verifies OTP, sets cookies. |
| `POST` | `/resend_otp` | Body: `{ "email" }`. Resends OTP for unverified users. |
| `POST` | `/refresh_token` | Uses `refreshToken` cookie; sets new `accessToken` cookie. |
| `POST` | `/signout` | Uses `refreshToken` cookie; revokes session in Redis; clears cookies. |

**Success response shape** (from `responseHandler`): `success`, `statusCode`, `message`, `data`, `timestamp`.

---

## Architecture (high level)

1. **User data** lives in **MongoDB** (`User`: email, `isVerified`).
2. **OTP** is stored in **Redis** with TTL; attempts are tracked to limit brute force.
3. After verification, **JWT access** (15 minutes) and **JWT refresh** (7 days) are created; **refresh token hash** is stored in Redis with matching TTL.
4. **Refresh** checks JWT signature, then compares token hash to Redis; **sign-out** deletes the Redis key so refresh no longer works.

```mermaid
sequenceDiagram
    participant Client
    participant API as Express API
    participant Mongo as MongoDB
    participant Redis as Redis
    participant Mail as Gmail SMTP

    Client->>API: POST /signup
    API->>Mongo: create user
    API->>Redis: store OTP hash
    API->>Mail: send OTP email
    Client->>API: POST /verify_email
    API->>Redis: verify OTP
    API->>Mongo: set isVerified
    API->>Redis: store refresh hash
    API->>Client: Set-Cookie access + refresh
```

---

## Prerequisites

- **Node.js** (compatible with your `package.json` engines if you add them)
- **MongoDB** URI (Atlas or local)
- **Redis** (local or Docker; this repo includes `docker-compose.yml` for Redis only)

---

## Environment variables

`src/config/env.js` validates the following at startup:

| Variable | Purpose |
|----------|---------|
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret for signing JWTs |
| `PORT` | HTTP port |
| `REDIS_URL` | Redis connection URL (e.g. `redis://localhost:6379`) |
| `CLIENT_ID` | Google OAuth2 client ID (Gmail) |
| `CLIENT_SECRET` | Google OAuth2 client secret |
| `GOOGLE_REFRESH_TOKEN` | OAuth2 refresh token for sending mail |
| `GOOGLE_EMAIL_USER` | Gmail address used as sender |

Example `.env` skeleton (do not commit real secrets):

```env
PORT=4000
MONGO_URI=mongodb://localhost:27017/auth
JWT_SECRET=your-long-random-secret
REDIS_URL=redis://localhost:6379

CLIENT_ID=
CLIENT_SECRET=
GOOGLE_REFRESH_TOKEN=
GOOGLE_EMAIL_USER=
```

---

## Run locally

1. **Start Redis** (optional: use bundled Compose):

   ```bash
   docker compose up -d
   ```

2. **Install and run**

   ```bash
   npm install
   npm run dev
   ```

   Or production-style: `npm start`

3. Ensure **MongoDB** is reachable and all **env** variables are set.

---

## NPM scripts

| Script | Command |
|--------|---------|
| `start` | `node server.js` |
| `dev` | `npx nodemon server.js` |

---

## Notes for maintainers

- **`auth.middleware.js`** is currently empty; add JWT verification from the `accessToken` cookie or `Authorization` header when you protect routes.
- **`secure: true`** on cookies requires HTTPS in non-local environments.
- Global error middleware maps `responseHandler.error` to the handler’s `sendError` name for consistent API error JSON.

---

## License

ISC (see `package.json`).
