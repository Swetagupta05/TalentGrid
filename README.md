# TalentGrid

**Where Talent Meets Opportunity.**

TalentGrid is a full-stack Recruitment and Talent Management Platform built as a clean modular monolith with React, Vite, Tailwind CSS, Express.js, Prisma ORM, and PostgreSQL.

---

## Architecture & Folder Structure

```text
TalentGrid/
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma          # User, Job, Application models + constraints
│   │   └── seed.js                # Idempotent local seed script
│   ├── src/
│   │   ├── config/
│   │   │   ├── env.js             # Environment loading & validation
│   │   │   └── prisma.js          # Singleton Prisma client
│   │   ├── middleware/
│   │   │   ├── auth.js            # JWT verification & role authorization
│   │   │   ├── errorHandler.js    # Centralized error & Prisma/Zod mapping
│   │   │   └── validate.js        # Zod request body/query validation
│   │   ├── modules/
│   │   │   ├── admin/             # Real-time recruitment analytics endpoint
│   │   │   ├── applications/      # Candidate apply, privacy-scoped views, admin review
│   │   │   ├── auth/              # Candidate registration, login, session identity
│   │   │   └── jobs/              # Open job search/details & admin job management
│   │   ├── app.js                 # Express application setup
│   │   └── server.js              # Server bootstrap & graceful shutdown
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/client.js          # Axios instance & error extraction
│   │   ├── components/            # BrandMark (TG), AppShell, StatusBadge, Modal, etc.
│   │   ├── context/AuthContext.jsx
│   │   ├── features/
│   │   │   ├── auth/              # Login, Register, and Admin Login pages
│   │   │   ├── candidate/         # Explore Jobs, Job Detail, Apply Modal, My Applications
│   │   │   └── admin/             # Dashboard Overview, Job Postings, Applications Queue
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── tailwind.config.js
│   └── package.json
├── package.json
└── README.md
```

---

## Core Capabilities

### Candidate Experience
- **Register & Sign In**: Public registration creates `CANDIDATE` accounts only, hashing passwords with bcrypt (`bcryptjs`).
- **Browse & Search Open Roles**: Filter open jobs by keyword (title, company, location, description, requirements) and employment type. Closed roles are hidden from public browsing.
- **Job Details & Application**: View full role requirements, submit a cover note, and prevent duplicate applications via both API validation and a PostgreSQL unique constraint on `(candidateId, jobId)`.
- **Application Status Tracking**: Private personal dashboard showing submitted applications and hiring stage progress (`APPLIED`, `SHORTLISTED`, `INTERVIEW`, `SELECTED`, `REJECTED`).

### Admin Console
- **Dedicated Admin Login**: Portal-checked authentication restricting admin console access strictly to `ADMIN` accounts.
- **Live Statistics Dashboard**: Real database counts for open/closed jobs, candidates, applications, pipeline stage distribution, top requisitions, and recent activity.
- **Job Management**: Create, edit, reopen, and close job postings.
- **Candidate & Application Review**: Search applicants by name, email, or role; filter by stage or job; inspect cover notes; and update application statuses.

---

## Local Setup

### 1. Prerequisites
- **Node.js** (v20+ recommended; verified on v24.13.0)
- **PostgreSQL** running locally (default port `5432`)

### 2. Create the Database & Environment Files
Create a PostgreSQL database named `talentgrid`, then configure environment variables:

```powershell
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env
```

Edit `backend\.env` with your PostgreSQL credentials and a strong random `JWT_SECRET`:

```env
PORT=5000
NODE_ENV=development
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/talentgrid?schema=public"
JWT_SECRET="your-long-random-secret-here"
JWT_EXPIRES_IN="7d"
CLIENT_URL="http://localhost:5173"
```

### 3. Install Dependencies, Migrate & Seed
```powershell
npm --prefix backend install
npm --prefix frontend install
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
```

Seeded accounts (override via `SEED_ADMIN_PASSWORD` / `SEED_CANDIDATE_PASSWORD` before running `npm run prisma:seed` if desired):
- **Admin**: `admin@talentgrid.io` / `TalentGridAdmin!2026`
- **Candidate**: `maya.lin@example.com` / `CandidatePass!2026`

### 4. Run Development Servers
In two terminals:

```powershell
# Terminal 1 — Backend API (http://localhost:5000)
npm run dev:backend

# Terminal 2 — Frontend App (http://localhost:5173)
npm run dev:frontend
```

---

## REST API Reference

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Health check |
| `POST` | `/api/auth/register` | Public | Register a candidate (`role` forced to `CANDIDATE`) |
| `POST` | `/api/auth/login` | Public | Authenticate user (supports `portal: "ADMIN"` gate) |
| `GET` | `/api/auth/me` | Authenticated | Return current user profile |
| `GET` | `/api/jobs` | Public / Auth | List open jobs (Admin can filter `OPEN`, `CLOSED`, `ALL`) |
| `GET` | `/api/jobs/:id` | Public / Auth | Get job details (includes candidate's own application if logged in) |
| `POST` | `/api/jobs` | Admin | Create a job posting |
| `PATCH` | `/api/jobs/:id` | Admin | Edit job details or open/close a job |
| `POST` | `/api/applications` | Candidate | Submit application (`candidateId` derived from JWT) |
| `GET` | `/api/applications/me` | Candidate | List only the authenticated candidate's applications |
| `GET` | `/api/applications` | Admin | Search and filter all candidate applications |
| `PATCH` | `/api/applications/:id/status` | Admin | Update application status |
| `GET` | `/api/admin/stats` | Admin | Live aggregated recruitment statistics |

---

## Security Controls
- Passwords hashed with `bcryptjs` (12 salt rounds).
- Public registration strictly assigns `CANDIDATE` role regardless of request payload.
- Role-based middleware (`authenticate`, `authorize`) protects all Admin and Candidate-private routes.
- Candidate identity (`candidateId`) is always derived from the verified JWT user (`req.user.id`).
- All payloads and query strings are validated with `zod`.
- Secrets are kept in `.env` and excluded via `.gitignore`.
