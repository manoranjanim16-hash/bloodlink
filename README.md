# Blood Link

Blood Link is a donor discovery and emergency coordination application. It contains a Next.js App Router client and an Express/Mongoose API.

## Requirements

- Node.js 20.19 or newer
- MongoDB (local or hosted)

## Setup

1. Copy `server/.env.example` to `server/.env` and set `MONGODB_URI` and a long random `JWT_SECRET`.
2. Copy `client/.env.example` to `client/.env.local` if the API is not running on `http://localhost:5000`.
3. Install and start:

```bash
npm run install:all
npm run dev
```

The client runs at http://localhost:3000 and the API at http://localhost:5000.

## Seed sample data

Set `MONGO_URI` in `server/.env` (the existing `MONGODB_URI` setting is also accepted), then run from the project root:

```bash
npm run seed --prefix server
```

The seed is repeatable and only replaces records linked to accounts ending in `@sample.bloodlink`. It refuses to run when `NODE_ENV=production`. Demo login: `kaviya.raj@sample.bloodlink` / `Donor@1234`.

## Security and medical note

Authentication is JWT-based; protected routes enforce ownership and phone visibility rules. Use HTTPS and a managed secrets store in production, configure a production CORS origin, and apply operational rate limits before deployment. This platform is not medical advice: hospitals must test and crossmatch all blood before transfusion.

## Quick test checklist

- Register and sign in; confirm the dashboard and navigation reflect the session.
- Search by blood group and normalized city/district/state; check available-only eligibility.
- Create an emergency request and check that eligible donors receive notifications.
- Respond as a donor, then confirm, complete, and verify donation history and fulfilled units.
- Check request ownership, transaction phone visibility, search history ownership, and signed-out urgent request privacy.
