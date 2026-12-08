# MediSlot Clinic Appointment Booking System

MediSlot is a React clinic appointment booking application with an Express REST API, MongoDB persistence, JWT authentication, and appointment reminders. The frontend uses React, Vite, and React Router. The backend uses Express, Mongoose, bcrypt, NodeCache, and Node.js EventEmitter.

## Setup

Requirements: Node.js 18 or newer and a running MongoDB instance.

### MongoDB and backend

Start MongoDB locally, then configure the backend environment:

```bash
cd backend
cp .env.example .env
# Edit .env and set a private, long JWT_SECRET and the correct MONGO_URI.
npm install
npm run seed
npm start
```

The API listens on `PORT` (5000 by default). The seed script creates four doctors, including one unavailable doctor, and a sample doctor login. Change seeded credentials before using a publicly accessible deployment. Do not commit `.env`.

### Frontend

In a second terminal:

```bash
cd frontend
cp .env.example .env
# Set VITE_API_URL to the backend URL, for example http://localhost:5001/api/v1
npm install
npm run dev
```

Vite reads `VITE_API_URL` when it starts; restart the dev server after changing it.

### Environment variables

| Variable | Used by | Purpose |
| --- | --- | --- |
| `PORT` | Backend | HTTP port; defaults to `5000` |
| `MONGO_URI` | Backend | MongoDB connection string |
| `JWT_SECRET` | Backend | Secret used to sign and verify bearer tokens |
| `VITE_API_URL` | Frontend | API base URL, such as `http://localhost:5001/api/v1` |

## API endpoints

Protected endpoints require `Authorization: Bearer <token>`. Registration creates patient accounts; doctor accounts are provisioned separately.

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/v1/auth/register` | Public | Register a patient |
| `POST` | `/api/v1/auth/login` | Public | Authenticate and receive a JWT |
| `GET` | `/api/v1/doctors` | Public | List doctors; response includes `X-Cache: HIT` or `MISS` |
| `PATCH` | `/api/v1/doctors/:id` | Doctor | Toggle the doctor's availability |
| `POST` | `/api/v1/appointments` | Patient | Book an appointment |
| `GET` | `/api/v1/appointments/my` | Patient | List the signed-in patient's appointments |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Appointment owner | Cancel an appointment that is still booked |
| `PATCH` | `/api/v1/appointments/:id/status` | Doctor | Advance an appointment through its status flow |

## Implementation notes

### Authentication, middleware, and data rules

Passwords are hashed with bcrypt. Login signs a JWT containing the user ID and role; the authentication middleware verifies the bearer token and the authorization middleware restricts routes by role. A request logger records method, URL, status, and elapsed time on the response `finish` event. The final error middleware maps Mongoose validation and cast errors to HTTP 400 and duplicate-key errors to HTTP 409, without returning stack traces.

Mongoose models define field validation, timestamps, and references. Appointment booking validates the doctor, date, slot, and visit type before writing. The server calculates the fee (video visits cost 80% of the consultation fee, rounded to the nearest rupee), rejects unavailable doctors, and checks for an existing non-cancelled appointment in the same doctor/date/slot. Patients can cancel only their own booked appointments. Doctors advance statuses in order: booked, checked-in, in-consultation, completed. Appointment responses populate the doctor's name and specialization where the route returns appointment lists or cancellation results.

### Richardson Maturity Model

The API is at **Level 2**: it exposes resource-oriented URLs and uses HTTP methods and status codes to represent operations and outcomes. It does not advertise state transitions through hypermedia links, so it does not meet Level 3.

## Task 5: cache and reminders

### Doctor cache

`backend/utils/cache.js` exports one shared NodeCache instance configured with a 60-second standard TTL. `GET /api/v1/doctors` reads and writes the `doctors:all` key and returns `X-Cache: HIT` for a cached response or `X-Cache: MISS` after loading doctors from MongoDB. Successful availability updates delete that key so the next doctor-list request is a MISS and reads the updated availability.

### Cache measurement

No timing values are filled in below because MongoDB was unavailable during this implementation session. This avoids presenting fabricated measurements. Record the six values on the same machine and network, with the backend and MongoDB running. For each sample pair, make an authenticated doctor availability update first (which invalidates the cache), time one GET as the MISS, then immediately time a second GET as the HIT. Repeat three times. Confirm the response headers as well as the timings.

| Sample | MISS response time (ms) | HIT response time (ms) |
| --- | ---: | ---: |
| 1 | Not measured | Not measured |
| 2 | Not measured | Not measured |
| 3 | Not measured | Not measured |
| Average | Not measured | Not measured |

Example request (replace the doctor ID and token with values from your local database):

```bash
curl -i -X PATCH "http://localhost:5001/api/v1/doctors/DOCTOR_ID" \
  -H "Authorization: Bearer DOCTOR_TOKEN"
curl -sS -o /dev/null -w 'elapsed=%{time_total}s\n' \
  -D - "http://localhost:5001/api/v1/doctors"
curl -sS -o /dev/null -w 'elapsed=%{time_total}s\n' \
  -D - "http://localhost:5001/api/v1/doctors"
```

The first GET after the PATCH should report `X-Cache: MISS`; the second should report `X-Cache: HIT`. Record each response's `time_total` in milliseconds. Calculate each average as the sum of its three samples divided by three. A HIT avoids the MongoDB query in this process, but actual speedup depends on MongoDB latency, machine load, and network conditions.

### Appointment reminder events

`backend/events/appointmentEvents.js` provides a custom Node.js EventEmitter. The appointment route emits `appointment-booked` after the database write succeeds. `backend/listeners/reminderListener.js`, registered once by the server, logs the reminder, waits two seconds to simulate delivery, and logs completion. The route does not await the listener, so the HTTP response is sent without waiting for the simulated reminder. This in-memory event is a demonstration, not a durable notification system.

## Scaling beyond one backend process

- **Cache:** NodeCache is process-local. Multiple server instances can serve different cached doctor lists, and one instance's invalidation does not clear another's cache. Use a shared Redis cache with a common key and publish invalidation events (or use a short TTL plus explicit versioning) so every instance observes availability changes.
- **Reminders:** EventEmitter listeners run only in the process that received the event; events can be lost if that process stops. Use a distributed queue such as RabbitMQ, Kafka, or a managed queue, with retry handling and idempotent reminder jobs.
- **Appointment clashes:** The current read-before-create clash check can race when requests arrive concurrently at different instances. Enforce the slot invariant in MongoDB as well, using an appropriate unique index for non-cancelled slots (or a transaction/atomic slot-reservation design). Handle duplicate-key conflicts as HTTP 409. Create and verify the database index during deployment before relying on it for concurrency protection.

## Verification notes

Backend syntax can be checked with:

```bash
find backend -name '*.js' -not -path '*/node_modules/*' -exec node --check {} \;
```

End-to-end API checks, seed execution, and cache timing measurements require MongoDB to be reachable through `MONGO_URI`.
