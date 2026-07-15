# OPMS — Online Patient Management System
**Federal Medical Centre, Keffi | HND Final Year Project**

## Tech Stack
- **Frontend:** React 18, Vite, Tailwind CSS, React Router v6, Axios
- **Backend:** Node.js, Express 4, MongoDB (Mongoose), JWT, bcrypt

## Project Structure
```
opms/
├── server/          # Node.js/Express REST API
│   ├── config/      # DB connection, constants
│   ├── controllers/ # Route handler logic
│   ├── middleware/  # Auth guard, error handler
│   ├── models/      # Mongoose schemas
│   ├── routes/      # Express route definitions
│   ├── seed/        # Database seeder
│   └── utils/       # Helper functions
└── client/          # React frontend (Vite)
    └── src/
        ├── api/         # Axios API calls per module
        ├── components/  # Shared UI + layout components
        ├── context/     # AuthContext (JWT + role state)
        ├── hooks/       # Custom React hooks
        ├── pages/       # One folder per role
        └── utils/       # Frontend helpers
```

## Setup & Run

### 1. Backend
```bash
cd server
cp .env.example .env
# Fill in MONGO_URI and JWT_SECRET in .env
npm install
npm run dev        # starts on http://localhost:5000
npm run seed       # (optional) seed test accounts
```

### 2. Frontend
```bash
cd client
npm install
npm run dev        # starts on http://localhost:5173
```

## Test Accounts (after seeding)
| Role    | Email                          | Password     |
|---------|--------------------------------|--------------|
| Admin   | admin@fmckeffi.gov.ng          | Admin@1234   |
| Doctor  | doctor@fmckeffi.gov.ng         | Doctor@1234  |
| Nurse   | nurse@fmckeffi.gov.ng          | Nurse@1234   |
| Cashier | cashier@fmckeffi.gov.ng        | Cashier@1234 |
| Patient | patient@test.com               | Patient@1234 |

## API Endpoints (Phase 1)
| Method | Route           | Access  | Description             |
|--------|-----------------|---------|-------------------------|
| POST   | /api/auth/register | Public | Patient self-registration |
| POST   | /api/auth/login    | Public | Login (all roles)        |
| GET    | /api/auth/me       | Private | Get current user profile |
| GET    | /api/health        | Public  | Server health check      |

## Build Phases
- **Phase 1 ✅** Foundation, auth, RBAC, project structure
- **Phase 2** Patient registration, appointments, doctor queue
- **Phase 3** Medical records, billing, reports
- **Phase 4** Testing, documentation, Chapter 4 write-up
