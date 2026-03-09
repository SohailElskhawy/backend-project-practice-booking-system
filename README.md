# DeskSync API

A modern, RESTful API for managing hot-desk bookings in coworking spaces and hybrid-remote offices. Built with **Express.js**, **TypeScript**, **Prisma**, and **PostgreSQL**.

## 🎯 Overview

DeskSync solves the problem of shared desk management in modern offices. Employees can discover available desks, book them for specific dates, and manage their reservations—while admins maintain desk inventory.

**Real Problem:** Employees show up to offices and find no available desks, or desks remain empty because people claim them but don't show up.

**Solution:** A programmatic API that prevents double-booking, tracks availability in real-time, and enables soft-cancellation for audit trails.

---

## ✨ Features

### Core Functionality
- **User Authentication** - Secure JWT-based auth with role-based access control (Admin/Member)
- **Desk Management** - Admins can create, update, and manage desk inventory
- **Availability Engine** - Query available desks for any date in `YYYY-MM-DD` format
- **Booking Lifecycle** - Book desks, view your upcoming reservations, cancel bookings
- **Double-Booking Prevention** - Database unique constraints + pre-flight checks ensure no conflicts
- **Soft Deletes** - Cancelled bookings are tracked (status = CANCELLED), not deleted

### Security
- Bcrypt password hashing with strong password rules
- JWT tokens with 15-minute expiration
- Role-based middleware (`requireAdmin`, `requireAuth`)
- Input validation on all endpoints
- Centralized error handling (no stack trace leaks)

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Runtime** | Node.js + TypeScript |
| **Framework** | Express.js |
| **ORM** | Prisma |
| **Database** | PostgreSQL |
| **Auth** | JWT + bcryptjs |
| **Validation** | Custom middleware (regex-based) |

---

## 📦 Installation & Setup

### Prerequisites
- Node.js 18+ and npm/yarn
- PostgreSQL 14+ running locally or remotely
- A `.env` file with required variables

### Steps

1. **Clone and install dependencies:**
   ```bash
   npm install
   ```

2. **Create `.env` file in project root:**
   ```env
   DATABASE_URL="postgresql://user:password@localhost:5432/desksync"
   JWT_SECRET="your-super-secret-key-min-32-chars"
   NODE_ENV="development"
   PORT=3000
   ```

3. **Set up the database:**
   ```bash
   npx prisma migrate deploy
   ```

4. **Generate Prisma client:**
   ```bash
   npx prisma generate
   ```

5. **Start the server:**
   ```bash
   npm start
   ```
   Server runs on `http://localhost:3000`

### Health Check
```bash
curl http://localhost:3000/health
# Response: { "ok": true }
```

---

## 🚀 API Endpoints

### Base URL
```
http://localhost:3000/api/v1
```

### Authentication Endpoints

#### Register User
```http
POST /auth/register
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```
**Response:** `201 Created`
```json
{
  "message": "User registered successfully",
  "user": { "id": "uuid", "email": "john@example.com", "name": "John Doe" },
  "accessToken": "eyJhbGc..."
}
```

#### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "SecurePass123!"
}
```
**Response:** `200 OK`
```json
{
  "message": "Login successful",
  "user": { "id": "uuid", "email": "john@example.com", "name": "John Doe" },
  "accessToken": "eyJhbGc..."
}
```

---

### Desk Endpoints

#### Create Desk (Admin Only)
```http
POST /desks
Authorization: Bearer <accessToken>
Content-Type: application/json

{
  "label": "Desk A1",
  "type": "STANDING"
}
```
**Valid desk types:** `STANDARD`, `STANDING`, `QUIET_ZONE`

**Response:** `201 Created`
```json
{
  "message": "Desk created successfully",
  "desk": {
    "id": "uuid",
    "label": "Desk A1",
    "type": "STANDING",
    "isActive": true,
    "createdAt": "2026-03-09T10:00:00Z"
  }
}
```

#### Get Available Desks
```http
GET /desks/availability?date=2026-03-15
Authorization: Bearer <accessToken>
```

**Response:** `200 OK`
```json
{
  "date": "2026-03-15",
  "availableDesks": [
    {
      "id": "uuid-1",
      "label": "Desk A1",
      "type": "STANDING",
      "isActive": true
    },
    {
      "id": "uuid-2",
      "label": "Desk B2",
      "type": "STANDARD",
      "isActive": true
    }
  ]
}
```

---

### Booking Endpoints

#### Create Booking
```http
POST /bookings
Authorization: Bearer <accessToken>
Content-Type: application/json

{
  "deskId": "uuid",
  "date": "2026-03-15"
}
```

**Response:** `201 Created`
```json
{
  "message": "Booking created",
  "booking": {
    "id": "uuid",
    "userId": "uuid",
    "deskId": "uuid",
    "bookingDate": "2026-03-15T00:00:00Z",
    "status": "ACTIVE",
    "createdAt": "2026-03-09T10:30:00Z"
  }
}
```

**Error Responses:**
- `400` - Invalid date format or desk is inactive
- `404` - Desk not found
- `409` - Desk already booked for this date (race condition caught)

#### Get My Bookings
```http
GET /bookings/me
Authorization: Bearer <accessToken>
```

**Response:** `200 OK`
```json
[
  {
    "id": "uuid",
    "userId": "uuid",
    "deskId": "uuid",
    "bookingDate": "2026-03-15T00:00:00Z",
    "status": "ACTIVE",
    "createdAt": "2026-03-09T10:30:00Z",
    "desk": {
      "id": "uuid",
      "label": "Desk A1",
      "type": "STANDING",
      "isActive": true
    }
  }
]
```

**Note:** Returns only upcoming (future) ACTIVE bookings, sorted by date ascending.

#### Cancel Booking
```http
PATCH /bookings/:id/cancel
Authorization: Bearer <accessToken>
```

**Response:** `204 No Content`

**Error Responses:**
- `404` - Booking not found
- `403` - Unauthorized (you don't own this booking)

---

## 🏗️ Project Structure

```
src/
├── app.ts                      # Express app setup & middleware
├── server.ts                   # Entry point (listen on PORT)
│
├── routes/                     # HTTP route definitions
│   ├── authRoutes.ts          # /api/v1/auth
│   ├── deskRoutes.ts          # /api/v1/desks
│   └── bookingRoutes.ts        # /api/v1/bookings
│
├── controllers/                # Request handlers (thin)
│   ├── authController.ts
│   ├── deskController.ts
│   └── bookingController.ts
│
├── services/                   # Business logic (fat)
│   ├── authService.ts
│   ├── deskService.ts
│   ├── bookingService.ts
│   └── prismaService.ts        # Prisma client singleton
│
├── middlewares/                # Express middleware
│   ├── authMiddleware.ts       # JWT verification & input validation
│   ├── roleMiddleware.ts       # Role-based access control
│   ├── validationMiddleware.ts # Request body/query validation
│   └── errorHandler.ts         # Centralized error handling
│
├── dtos/                       # Data transfer objects (interfaces)
│   ├── auth/
│   ├── desk/
│   └── booking/
│
├── utils/
│   ├── AppError.ts             # Custom error class
│   ├── jwt.ts                  # JWT generation & verification
│   ├── logger.ts               # Logging utility
│   └── validators.ts           # Validation helpers
│
├── types/
│   └── index.ts                # Global TypeScript types (Express.Request.user)
│
└── tests/                      # Test files (placeholder)

prisma/
├── schema.prisma               # Database schema
└── migrations/                 # Migration history
```

---

## 🔐 Authentication Flow

1. **Register**: User provides name, email, password
   - Password hashed with bcrypt (10 rounds)
   - User created with `role: MEMBER` by default
   - JWT access token issued immediately

2. **Login**: User provides email & password
   - Password compared against bcrypt hash
   - JWT access token issued (15m expiration)

3. **Protected Routes**: All booking/desk endpoints require JWT
   - Token passed in `Authorization: Bearer <token>` header
   - `requireAuth` middleware verifies token, attaches `req.user`
   - `requireRole` middleware checks if user has required role

---

## 📊 Database Schema

### Users Table
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid(),
  email VARCHAR UNIQUE NOT NULL,
  name VARCHAR NOT NULL,
  passwordHash VARCHAR NOT NULL,
  role ENUM ('ADMIN', 'MEMBER') DEFAULT 'MEMBER',
  createdAt TIMESTAMP DEFAULT now(),
  updatedAt TIMESTAMP
);
```

### Desks Table
```sql
CREATE TABLE desks (
  id UUID PRIMARY KEY DEFAULT uuid(),
  label VARCHAR UNIQUE NOT NULL,
  type ENUM ('STANDARD', 'STANDING', 'QUIET_ZONE') DEFAULT 'STANDARD',
  isActive BOOLEAN DEFAULT true,
  createdAt TIMESTAMP DEFAULT now(),
  updatedAt TIMESTAMP
);
```

### Bookings Table
```sql
CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT uuid(),
  userId UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  deskId UUID NOT NULL REFERENCES desks(id) ON DELETE CASCADE,
  bookingDate DATE NOT NULL,
  status ENUM ('ACTIVE', 'CANCELLED') DEFAULT 'ACTIVE',
  createdAt TIMESTAMP DEFAULT now(),
  updatedAt TIMESTAMP,
  
  UNIQUE(deskId, bookingDate) WHERE status = 'ACTIVE'
);
```

---

## 🛡️ Race Condition Prevention

The API prevents double-booking via a two-layer defense:

1. **Pre-flight Check (UX):** Service queries existing ACTIVE bookings before insert
   - Fast rejection if desk already booked
   - Provides immediate feedback to user

2. **Database Unique Constraint (Safety):** Prisma enforces partial unique index
   ```prisma
   @@unique([deskId, bookingDate], where: { status: "ACTIVE" })
   ```
   - Even if two requests pass pre-check simultaneously, only one succeeds
   - Second request triggers Prisma error code `P2002`
   - API catches this and returns `409 Conflict`

---

## ⚙️ Error Handling

All errors follow a consistent JSON shape:

```json
{
  "error": {
    "message": "Human-readable error",
    "code": "ERROR_CODE"
  }
}
```

### Error Codes
- `INVALID_CREDENTIALS` - Login failed (wrong password/email)
- `EMAIL_ALREADY_EXISTS` - Registration with duplicate email
- `USER_NOT_FOUND` - User doesn't exist
- `DESK_ALREADY_EXISTS` - Desk label is not unique
- `DESK_ALREADY_BOOKED` - Desk booked for that date
- `BOOKING_NOT_FOUND` - Booking ID doesn't exist
- `BOOKING_FORBIDDEN` - User doesn't own this booking
- `INTERNAL_SERVER_ERROR` - Unexpected server error (no stack trace leaked)

---

## 🧪 Testing with Postman/Insomnia

### Quick Test Flow

1. **Register a user:**
   ```
   POST http://localhost:3000/api/v1/auth/register
   {
     "name": "Alice",
     "email": "alice@example.com",
     "password": "AliceSecure123!"
   }
   ```
   Save the `accessToken`.

2. **Register an admin (manually in DB or via app code):**
   ```sql
   UPDATE users SET role = 'ADMIN' WHERE email = 'admin@example.com';
   ```

3. **Create a desk (as admin):**
   ```
   POST http://localhost:3000/api/v1/desks
   Authorization: Bearer <ADMIN_TOKEN>
   {
     "label": "Desk A1",
     "type": "STANDING"
   }
   ```
   Save the desk `id`.

4. **Check availability:**
   ```
   GET http://localhost:3000/api/v1/desks/availability?date=2026-03-15
   Authorization: Bearer <ALICE_TOKEN>
   ```

5. **Book the desk:**
   ```
   POST http://localhost:3000/api/v1/bookings
   Authorization: Bearer <ALICE_TOKEN>
   {
     "deskId": "<DESK_ID>",
     "date": "2026-03-15"
   }
   ```

6. **View your bookings:**
   ```
   GET http://localhost:3000/api/v1/bookings/me
   Authorization: Bearer <ALICE_TOKEN>
   ```

7. **Cancel the booking:**
   ```
   PATCH http://localhost:3000/api/v1/bookings/<BOOKING_ID>/cancel
   Authorization: Bearer <ALICE_TOKEN>
   ```

---

## 📚 Password Requirements

Passwords must:
- Be at least 8 characters long
- Contain at least one uppercase letter
- Contain at least one lowercase letter
- Contain at least one digit
- Contain at least one special character (`!@#$%^&*`, etc.)

Example: `AliceSecure123!` ✅

---

## 🚀 Deployment Considerations

- Keep `JWT_SECRET` and `DATABASE_URL` in environment variables
- Use strong secret (minimum 32 random characters)
- Set `NODE_ENV=production` for production
- Use a managed PostgreSQL service (AWS RDS, Heroku Postgres, etc.)
- Consider adding CORS if frontend is separate domain
- Monitor error logs for unexpected failures

---

## 📝 Learning Outcomes

This project demonstrates:
- **Layered Architecture:** Routes → Controllers → Services → DB
- **Separation of Concerns:** Each file has one responsibility
- **Authentication & Authorization:** JWT + role-based access
- **Database Design:** Foreign keys, unique constraints, soft deletes
- **Race Condition Prevention:** Pre-checks + DB unique constraints
- **Error Handling:** Centralized, consistent error responses
- **Input Validation:** Middleware-based validation before business logic
- **TypeScript:** Type safety across request/response objects

---

## 📄 License

This is a student project created for learning purposes.

---

## 🤝 Contributing

This is a learning project. Feel free to fork and extend it!

Some ideas:
- Add check-in system (users check in by 10 AM or booking auto-cancels)
- Filter desks by amenities (dual monitors, standing, quiet zone)
- Add booking history (past + future)
- Implement refresh tokens (extend JWT expiration)
- Add email notifications for booking confirmations

