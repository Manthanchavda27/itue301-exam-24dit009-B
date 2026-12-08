# MediSlot

MediSlot is a clinic appointment booking system for the Advanced Web Development practical examination. The project uses React with Vite for the frontend and Node.js with Express for the backend. MongoDB is the database, with Mongoose for data modeling. The planned stack also includes JWT and bcrypt authentication, node-cache, and Node.js EventEmitter background processing.

## Project structure

- `frontend/` — React application and client side routes, components, pages, and context.
- `backend/` — Express application, MongoDB configuration, models, routes, controllers, middleware, events, and listeners.

## Prerequisites

- Node.js and npm
- A MongoDB instance (local or hosted)

## Setup

1. Install frontend dependencies:

   ```bash
   cd frontend
   npm install
   ```

2. Copy `frontend/.env.example` to `frontend/.env` and set the backend URL if needed.

3. Install backend dependencies:

   ```bash
   cd ../backend
   npm install
   ```

4. Copy `backend/.env.example` to `backend/.env` and set the MongoDB connection string and a JWT secret.

5. Run the backend from `backend/` with `npm run dev`.

6. Run the frontend from `frontend/` with `npm run dev`.

This scaffold prepares the project structure and local development scripts. Application features will be added in later phases.
