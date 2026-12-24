# HostelHub Backend

Express.js + PostgreSQL API server for the HostelHub hostel management and seat booking platform.

## Overview & Problem Statement

HostelHub solves the manual, error-prone process of managing student hostel listings, rooms, seat inventory, booking requests, and payments. It provides separate role-based permissions for Students, Managers, and Admins with server-enforced ownership checks, double-booking prevention, and Stripe Checkout payment verification.

## User Roles & Permissions

- **Student**: Browse hostels/rooms/seats, create bookings, pay via Stripe Checkout, cancel pending bookings, view own booking and payment history.
- **Manager**: Create, update, and delete their own hostels, rooms, and seats; review, approve, reject, and complete bookings belonging to their hostels.
- **Admin**: View platform statistics and revenue charts, manage all users (change roles, block/unblock), and inspect all Stripe payment records.

## Technology Stack

- Node.js, Express 5, TypeScript (executed via `tsx`)
- PostgreSQL (`pg`)
- JWT (`jsonwebtoken`), `bcryptjs`, `cookie-parser`, `google-auth-library`
- Stripe (`stripe`) with Checkout Sessions and signed Webhooks
- Zod (`zod`) for request validation

## Environment Variables

Copy `.env.example` to `.env` and configure:

```env
PORT=8000
NODE_ENV=development
CLIENT_URL=http://localhost:3000
DATABASE_URL=postgresql://user:password@localhost:5432/hostelhub
JWT_SECRET=your_jwt_access_secret
JWT_REFRESH_SECRET=your_jwt_refresh_secret
ACCESS_TOKEN_EXPIRES_IN=15m
REFRESH_TOKEN_EXPIRES_IN=7d
GOOGLE_CLIENT_ID=your_google_client_id
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=whsec_your_stripe_webhook_secret
```

## Authentication & Token Storage Strategy

- **Access Token**: Short-lived JWT (`15m`) returned in JSON responses and verified on every protected endpoint via the reusable `auth(...allowedRoles)` middleware.
- **Refresh Token**: Long-lived JWT (`7d`) stored in an **HttpOnly cookie** (`SameSite=Lax` in development, `SameSite=None; Secure` in production). Its SHA-256 hash is persisted in PostgreSQL (`RefreshTokens`), enabling token rotation, reuse detection, logout revocation, and automatic revocation when a user is blocked.
- **Authorization Middleware**: A single reusable `auth(...roles)` middleware verifies the JWT, loads current user status/role from PostgreSQL, rejects blocked users (`403`), and enforces role checks (`auth()`, `auth("admin")`, `auth("manager")`, `auth("student")`, etc.).

## Important Design Decision

**PostgreSQL partial unique index + transactional locking for double-booking prevention and webhook idempotency.** Seat booking creation locks the seat row with `SELECT ... FOR UPDATE`, checks for any active booking (`Pending`, `Paid`, `Approved`), and is backed by a partial unique index `idx_bookings_active_seat`. Stripe webhook events are recorded in `StripeWebhookEvents` inside a database transaction so duplicate deliveries are safely ignored.

## Key Endpoints

- Auth: `POST /api/v1/auth/login`, `POST /api/v1/auth/google/login`, `POST /api/v1/auth/refresh`, `POST /api/v1/auth/logout`, `GET /api/v1/auth/me`
- Users: `POST /api/v1/users/register` (always assigns `Student` role)
- Hostels: `GET /api/v1/hostel` (supports `search`, `location`, `sortBy`, `page`, `limit`), `GET /api/v1/hostel/:id`, `POST /api/v1/hostel`, `PATCH /api/v1/hostel/:id`, `DELETE /api/v1/hostel/:id`
- Rooms & Seats: CRUD under `/api/v1/room` and `/api/v1/seats` with manager ownership verification
- Bookings: `POST /api/v1/booking`, `GET /api/v1/booking/my`, `PATCH /api/v1/booking/:id/cancel`
- Manager Applications (Bookings): `GET /api/v1/manager/application`, `PATCH /api/v1/manager/application/:id/approve|reject|complete`
- Payments (Stripe): `POST /api/v1/payment/create-checkout-session`, `POST /api/v1/payment/webhook` (raw body), `GET /api/v1/payment/verify/:sessionId`, `GET /api/v1/payment/my`, `GET /api/v1/payment/all`
- Admin: `GET /api/v1/admin`, `GET /api/v1/admin/stats`, `PATCH /api/v1/admin/:id/role|block|unblock`

## Scripts

```bash
npm run dev
```

## Live Deployment & Admin Account

- Backend Live URL: *(configure after deployment)*
- Admin Login: *(configured manually in database or seed script — do not commit real secrets)*
