# Digital Independence Dashboard

A self-hosted, full-stack dashboard for tracking your journey to complete digital independence — escape Big Tech one checkbox at a time.

**Stack:** React · Vite · Tailwind CSS · Framer Motion · Express · PostgreSQL · JWT

---

## Local Development

### Prerequisites
- Node.js 20+
- PostgreSQL 14+
- Distrobox `study-hub-ubuntu` (or native Linux env)

### 1. Clone & Install
```bash
git clone <repo-url>
cd digital-independence
npm run setup    # installs all server + client deps
```

### 2. Environment Variables

Create `server/.env`:
```env
NODE_ENV=development
PORT=7070
DATABASE_URL=postgresql://postgres:your_password@localhost:5432/digital_independence
JWT_ACCESS_SECRET=your_super_secret_access_key_change_this
JWT_REFRESH_SECRET=your_super_secret_refresh_key_change_this
CLIENT_ORIGIN=http://localhost:5173
ADMIN_USERNAME=admin
ADMIN_PASSWORD=your_strong_password
```

### 3. Setup Database
```bash
# Create the database
createdb digital_independence

# Run schema
psql digital_independence < server/src/db/schema.sql

# Seed admin user + default data
npm run seed:db
```

### 4. Run Dev Servers
```bash
npm run dev
```
- Frontend: http://localhost:5173
- Backend API: http://localhost:7070

---

## Render Deployment

1. Connect your GitHub repo to Render
2. Create a new **Blueprint** and point to `render.yaml`
3. After first deploy, set these env vars manually in the Render dashboard:
   - `ADMIN_USERNAME` — your login username
   - `ADMIN_PASSWORD` — your login password (will be hashed on first run)
4. Trigger a deploy — the seed script runs automatically on first boot

---

## Project Structure

```
digital-independence/
├── client/          # React + Vite frontend
├── server/          # Express + Node.js backend
├── render.yaml      # Render deployment blueprint
└── README.md
```

---

## Security Notes

- Passwords are hashed with **bcrypt** (12 rounds)
- JWT access tokens expire in **15 minutes**
- Refresh tokens are stored in **httpOnly session cookies** (cleared on browser close)
- All refresh tokens are tracked in DB — logout invalidates them immediately
- All API routes require a valid Bearer token
