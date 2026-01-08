# Real Estate Management System (React + Vite + Tailwind) + (Node/Express + MySQL) + Socket.IO

## Prerequisites
- Node.js 18+
- XAMPP (MySQL)
- (optional) Git

## Database (XAMPP)
1) Start Apache + MySQL in XAMPP  
2) Create DB: `real_estate_system`  
3) Import:
- `database/schema.sql`
- `database/seed.sql`

### Default credentials
- Admin: `admin@realestate.com` / `Admin123!`
- Owner: `ahmed.ali@owners.com` / `Admin123!`
- Renter: `ayaan.renter@renters.com` / `Admin123!`

## Backend
```bash
cd backend
npm install
cp .env.example .env
npm run dev
```
API: http://localhost:5000  
Uploads: http://localhost:5000/uploads/...

## Frontend
```bash
cd frontend
npm install
npm run dev
```
Web: http://localhost:5173

## Realtime
Socket.IO enabled. Client joins rooms:
- `role:{role}`, `{role}:{id}`, `user:{id}`

Events:
`properties:changed`, `deals:changed`, `users:changed`, `complaints:changed`, `reviews:changed`, `reports:changed`, `activities:changed`

## RBAC guarantees (Audit fixes)
- Renter cannot access Reports UI nor `/api/reports` (403).
- Owner data is scoped to owner_id everywhere.
- Socket events are scoped; no global broadcasting.
