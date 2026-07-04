# Neeriksha 🏛️

> AI-powered city issue reporting system with dual dashboards for citizens and municipal authorities.

![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat&logo=nextdotjs&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat&logo=nodedotjs&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat&logo=mongodb&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=flat&logo=tailwind-css&logoColor=white)

---

## What is Neeriksha?

Neeriksha is a civic issue reporting platform that allows citizens to photograph
and report city problems — potholes, garbage overflow, broken streetlights, open
drains — directly to Karnataka municipal authorities. Authorities get a separate
dashboard to review, prioritize, and update the status of each reported issue.
An AI validation layer filters out spam and invalid photo submissions automatically.

---

## Features

- **Citizen dashboard** — report issues with photo upload, category, and location
- **Authority dashboard** — view all reported issues in a table with status management
- **AI photo validation** — automatically filters invalid or spam image submissions
- **Status tracking** — Pending / Processing / Resolved / Invalid per issue
- **Role-based access** — authority login restricted to `@gov.in` / `@kmc.karnataka.gov.in` emails
- **Real-time updates** — new valid issues appear in the authority table automatically
- **Issue modal** — click any photo thumbnail to see full issue description

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js, TypeScript, Tailwind CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB (Mongoose) |
| Auth | JWT |
| File uploads | Multer |
| AI validation | Image classification (placeholder → pre-trained model) |

---

## Project Structure

neeriksha-fend/          ← Frontend (Next.js)
├── app/                 ← Next.js app router pages
├── components/          ← Reusable UI components
├── hooks/               ← Custom React hooks
├── lib/                 ← Utility functions and API helpers
├── styles/              ← Global styles
└── public/              ← Static assets
neeriksha-bend/          ← Backend (Node.js + Express)
├── index.js             ← Entry point, Express server
├── models/              ← Mongoose schemas (User, Issue)
├── controller/          ← Business logic (auth, issues)
├── routes/              ← API route definitions
├── middleware/          ← JWT auth middleware, error handler
├── auth-backend/        ← Authentication logic
└── uploads/             ← Uploaded issue photos

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/signup` | Authority registration |
| POST | `/api/auth/login` | Authority login → returns JWT |
| GET | `/api/issues` | Fetch all reported issues |
| POST | `/api/issues` | Citizen submits new issue with photo |
| PATCH | `/api/issues/:id/status` | Authority updates issue status |

---

## How to Run Locally

### Prerequisites
- Node.js v18+
- MongoDB (local or Atlas)

### Backend
```bash
cd neeriksha-bend
npm install
# Add your MongoDB URI and JWT secret to .env
npm start
```

### Frontend
```bash
cd neeriksha-fend
npm install
npm run dev
```

Open **http://localhost:3000**

---

## Authority Login Rules

Only email addresses ending with `@gov.in` or `@kmc.karnataka.gov.in` are accepted
for authority sign up and login. Citizens use a separate public-facing interface.

---

## How AI Validation Works

When a citizen submits a report, the photo is passed through an image classification
check before being added to the authority dashboard. If the photo is detected as
irrelevant or spam, the issue is automatically marked Invalid and excluded from the
main table — only the Invalid count in the stats row is incremented.

---

*Built to bridge the gap between Karnataka citizens and municipal authorities through
a fast, transparent, and AI-assisted civic reporting platform.*

