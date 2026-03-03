### 1. Project Overview

**Project Name:** DeskSync API (Coworking Hot-Desk Booking System)

**Real-world problem it solves:** Shared offices and hybrid-remote companies often struggle with desk management. Employees show up to find no desks available, or desks remain empty because people claim them but don't show up. DeskSync solves this by providing a programmatic way to manage, query, and reserve daily desk inventory.

**Target users:** * **Members/Employees:** Need to find available desks for specific dates and book them.

* **Admins (Office Managers):** Need to manage the desk inventory.

---

### 2. Functional Requirements

**Core features (Scoped for 1–3 days):**

* **Authentication & Roles:** Secure login with JWT. Two distinct user roles: `admin` and `member`.
* **Desk Management (Admin only):** Add, update, or remove desks from the system.
* **Availability Engine:** Users can query which desks are available on a specific `YYYY-MM-DD` date.
* **Booking Lifecycle:** Users can book an available desk for a specific date, view their upcoming bookings, and cancel a booking.
* **Business Logic Constraint:** A desk cannot be double-booked on the same date.

**Optional stretch features (If you finish early):**

* **Check-in System:** An endpoint to "check in" to a booking. If a user doesn't check in by 10:00 AM, a cron job auto-cancels the booking and frees the desk.
* **Desk Amenities Filtering:** Allow users to filter desks by features (e.g., "dual monitors", "standing desk").

---

### 3. Technical Requirements

#### Suggested Architecture (Layered/Modular)

Don't put everything in your route files. We want to practice the **Separation of Concerns**. Keep your controllers skinny and your services fat.

* `/src/routes` - Defines the HTTP endpoints and attaches middleware.
* `/src/controllers` - Extracts request data, calls the service, and sends the HTTP response.
* `/src/services` - Where the actual business logic lives (e.g., checking if a desk is double-booked).
* `/src/middlewares` - Reusable logic like `requireAuth`, `requireAdmin`, and `errorHandler`.
* `/src/utils` - Helpers, logging configurations, and custom error classes.

#### Database Schema Design

I recommend using a relational database (like PostgreSQL) with an ORM (like Prisma or Sequelize) because bookings are inherently relational.

* **`users` table**
* `id` (UUID, Primary Key)
* `email` (String, Unique)
* `password_hash` (String)
* `role` (Enum: 'member', 'admin')


* **`desks` table**
* `id` (UUID, Primary Key)
* `label` (String, Unique, e.g., "Desk A1")
* `type` (Enum: 'standard', 'standing', 'quiet-zone')
* `is_active` (Boolean, default: true)


* **`bookings` table**
* `id` (UUID, Primary Key)
* `user_id` (UUID, Foreign Key)
* `desk_id` (UUID, Foreign Key)
* `booking_date` (Date, Date-only format)
* `status` (Enum: 'active', 'cancelled')
* *Constraint:* Unique compound index on `(desk_id, booking_date)` where `status = 'active'`.



#### Key API Endpoints

* **Auth:**
* `POST /api/v1/auth/register`
* `POST /api/v1/auth/login`


* **Desks:**
* `POST /api/v1/desks` (Admin only)
* `GET /api/v1/desks/availability?date=YYYY-MM-DD` (Public/Member)


* **Bookings:**
* `POST /api/v1/bookings` (Requires body: `{ desk_id, date }`)
* `GET /api/v1/bookings/me` (Gets current user's bookings)
* `PATCH /api/v1/bookings/:id/cancel` (Soft deletes/cancels a booking)



#### Validation and Error-Handling Strategy

* **Validation:** Use a schema validation library like **Zod** or **Joi** in a middleware before the request hits your controller. Never trust client input.
* **Error Handling:** Create a custom `AppError` class that extends the native `Error` object to include HTTP status codes. Write a centralized `errorHandler` middleware that catches unhandled exceptions, logs them appropriately (using a library like Winston or Pino), and returns a clean JSON error response to the client without leaking stack traces.

#### Authentication/Authorization

* Issue a JSON Web Token (JWT) upon login.
* Pass it via the `Authorization: Bearer <token>` header.
* Create an `authMiddleware` to verify the token and attach the user payload to `req.user`. Create a secondary `roleMiddleware` to block non-admins from sensitive routes.

---

### 4. Learning Objectives

* **Date and Time Handling:** Dates are notoriously tricky in backend engineering. You'll learn how to handle timezone-agnostic dates (`YYYY-MM-DD`) safely so a booking made in Tokyo works perfectly in New York.
* **Race Conditions & Idempotency:** You will need to write a database query that ensures two users clicking "Book" at the exact same millisecond don't reserve the same desk.
* **Modular Architecture:** You will practice decoupling your HTTP layer (Express) from your business logic layer.
* **Common Mistakes to Avoid:**
* *Fat Controllers:* Don't put database queries directly in your controllers.
* *Hardcoded Secrets:* Keep all JWT secrets, DB connection strings, and ports in a `.env` file.
* *Swallowing Errors:* Avoid empty `catch` blocks. Always log errors or pass them to `next(error)`.



---

### 5. Constraints

* **Keep it simple:** Do not introduce microservices, Docker, or Kubernetes for this. A single monolithic Express application is exactly what you need.
* **No Frontend:** Resist the urge to build a React app for this. Test entirely using Postman, Insomnia, or Bruno. Focus 100% of your energy on the API contract, status codes, and database.
* **No Payments:** Even if you imagine desks cost money to rent, skip Stripe/payment integrations. It inflates the scope beyond 3 days.
