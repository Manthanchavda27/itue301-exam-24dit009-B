# MediSlot

MediSlot is a clinic appointment booking system for the Advanced Web Development practical examination. It uses React, Vite, React Router, and Axios for the frontend; Node.js and Express for the API; MongoDB with Mongoose for persistence; JWT and bcrypt for authentication; node-cache for short-lived doctor-list caching; and Node.js EventEmitter for the simulated appointment reminder.

## Requirements

- Node.js and npm
- MongoDB running locally or a reachable MongoDB connection string

## Setup

From the project root, copy the environment examples and fill in the backend values in `backend/.env`:

```powershell
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

Set `MONGO_URI` to your MongoDB connection string, `JWT_SECRET` to a private signing secret, and `SEED_DOCTOR_PASSWORD` to the password you want for the seeded doctor accounts. The frontend API URL defaults to `http://localhost:5000/api/v1`.

In the first terminal, install and start the backend. Seed doctor profiles once after MongoDB is available:

```powershell
Set-Location backend
npm install
npm run seed
npm run dev
```

In a second terminal, install and start the frontend:

```powershell
Set-Location frontend
npm install
npm run dev
```

For a production frontend build, run `npm run build` from `frontend/`. The API starts on port `5000` by default; set `PORT` in `backend/.env` to change it.

## Main API routes

All application routes use the `/api/v1` prefix. Protected endpoints require `Authorization: Bearer <token>`.

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/auth/register` | Public | Create a patient account |
| POST | `/auth/login` | Public | Authenticate and return a one-hour JWT |
| GET | `/doctors` | Public | List doctors and availability |
| PATCH | `/doctors/:id` | Doctor | Set the signed-in doctor's `available` boolean |
| POST | `/appointments` | Patient | Book with `doctorId`, `date`, `slot`, and `mode` |
| GET | `/appointments/my` | Patient or doctor | Return the signed-in patient's or assigned doctor's appointments |
| PATCH | `/appointments/:id/cancel` | Patient owner | Cancel a booked appointment |
| PATCH | `/appointments/:id/status` | Assigned doctor | Advance an appointment status |
| GET | `/api/health` | Public | Check API health (outside the `/api/v1` versioned routes) |

Registration always creates a patient. The API calculates appointment fees. Duplicate active doctor/date/slot bookings receive HTTP 409; MongoDB's unique active-slot index also guards concurrent requests across server instances. Cancellation releases the slot for reuse.

## Richardson Maturity Model

MediSlot is approximately **Level 2**: it exposes resources at distinct URLs and uses HTTP methods, status codes, and JSON representations. It does not provide hypermedia links that guide clients through the API, so it does not meet Level 3.

## Frontend build sizes

Vite production output before the appointment-list and doctor-panel integration was **337.23 kB JavaScript (109.61 kB gzip)** and **7.36 kB CSS (2.15 kB gzip)**. The current build output is:

| Output | Raw size | Gzip size | Loading |
| --- | ---: | ---: | --- |
| Main JavaScript | 343.19 kB | 111.19 kB | Initial application bundle |
| DoctorPanel JavaScript | 3.51 kB | 1.48 kB | Loaded on `/doctor` only |
| CSS | 11.20 kB | 2.90 kB | Initial application styles |

Thus the doctor panel is split into a separate lazy-loaded chunk. The values above are Vite's reported build sizes, not browser transfer measurements. The main bundle grew by 5.96 kB raw (1.58 kB gzip) compared with the prior build; the deferred doctor chunk is 3.51 kB raw (1.48 kB gzip).

## Cache measurements

Doctor-list caching is configured with a 60-second node-cache TTL. The endpoint emits `X-Cache: MISS` when it queries MongoDB and `X-Cache: HIT` when it serves a cached list. Doctor availability updates invalidate the local cache.

| Scenario | Expected cache result from implementation | Measured latency / throughput |
| --- | --- | --- |
| First doctor-list request after cache miss | `X-Cache: MISS` | Not measured |
| Repeat request before TTL expires | `X-Cache: HIT` | Not measured |
| Request after availability update invalidates cache | Next read is a miss | Not measured |
| Expiration | 60-second TTL configured | Not measured |

No load test or runtime cache benchmark was performed; no performance figures are inferred from the build output.

## Scaling notes

Three backend instances can sit behind a load balancer because API authentication uses signed JWTs and all instances can use the same MongoDB database and signing secret. MongoDB indexes are shared, so the unique active-slot key protects against two instances accepting the same slot at once; duplicate-key errors are returned as HTTP 409. Cancellation removes the active key, making the slot bookable again.

The current node-cache and EventEmitter are process-local. Each instance has its own doctor cache, so availability invalidation on one instance does not immediately clear the other two. A multi-instance deployment needs a shared cache or cross-instance invalidation mechanism (and may retain node-cache as a local layer). Likewise, EventEmitter reminders are only delivered by the instance that accepted the booking and are not durable if that process exits. Reliable distributed reminders need a shared durable queue or a MongoDB outbox/worker pattern. These distributed components are not included in this practical implementation.
