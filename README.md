# Transport Scheduler API (Railway / Firestore)

This project is a Node.js + Express backend for an order & transport scheduling system.
It uses **Firestore** as the database and is designed to deploy on **Railway** (or any Node host).

## Features included
- Orders CRUD and create-with-auto-schedule
- Scheduling algorithm (assign vehicle + driver)
- Drivers endpoints (location update, start/finish jobs)
- Stock endpoints
- Firestore integration
- Dockerfile and GitHub Actions workflow included

## Setup

1. Create Firebase project and service account key JSON.
2. Set environment variable `FIREBASE_SERVICE_ACCOUNT` to the JSON string (escape newlines) in Railway or your host.
3. Set `PORT` if needed.

Example (local):
```bash
export FIREBASE_SERVICE_ACCOUNT='{"type":"service_account",...}' 
npm install
npm run dev
```

## Firestore collections expected
- orders
- vehicles
- drivers
- stock
- schedules
- locations

## Deploy to Railway
- Push repo to GitHub
- Connect Railway to the repo and set `FIREBASE_SERVICE_ACCOUNT` env var
- Start command: `npm start`

## Notes
- This skeleton uses minimal auth (driver login is placeholder). Integrate Firebase Auth or other auth for production.
- Scheduling logic is basic and should be improved for complex rules (time windows, multi-stop routing, capacity aggregation).
