# FixMyCampus

**Campus issue reporting and tracking**

Students often report broken equipment, water leaks or Wi-Fi problems without knowing whether the issue has already been reported or resolved. FixMyCampus is a portal for **submitting, confirming, assigning and tracking** campus issues. To cut down on duplicate tickets, students can **confirm an existing report** ("I'm facing this too") instead of filing a new one.

## Features

- **Submit** an issue with a title, description, category and location
- **Confirm** an existing issue. Each student can confirm once, and the issue shows how many students are affected.
- **Assign** an issue to a department (admin only)
- **Track** each issue's status (Open → Assigned → In Progress → Resolved) in a timeline
- **Search and filter** issues by status
- **Login** with two roles, student and admin, using JWT and bcrypt-hashed passwords
- **Input validation** in the browser and on the server (express-validator)
- **Error handling**: one central handler returns `{ error, details }` with the correct HTTP status code
- **Responsive design**: mobile-first CSS

## Tech stack

React 19 + React Router + Vite · Node.js + Express 5 REST API · MongoDB + Mongoose · JWT + bcryptjs · express-validator · Node test runner + Supertest

## Folder structure

```
server/
  src/config/        db connection, fixed lists (categories, statuses, departments)
  src/models/        User, Issue
  src/controllers/   route logic
  src/routes/        URL → validation → controller
  src/middleware/    auth (JWT), validate, error handler
  src/validators/    express-validator rules
  src/app.js         Express app
  src/server.js      starts the server
  src/seed.js        creates the admin account
  tests/api.test.js  API tests
client/
  src/api/client.js  fetch wrapper (token + errors)
  src/context/       logged-in user
  src/components/    Alert, StatusBadge
  src/pages/         Auth, Dashboard, ReportIssue, IssueDetail
  src/index.css      responsive styles
```

## Setup (Windows)

1. Install **Node.js LTS** from <https://nodejs.org>.
2. Install **MongoDB Community Server** from <https://www.mongodb.com/try/download/community>. Keep "Install MongoD as a Service" ticked.
3. Start the backend in PowerShell:
   ```powershell
   cd server
   npm install
   copy .env.example .env
   npm run seed
   npm run dev
   ```
4. Start the frontend in a second PowerShell window:
   ```powershell
   cd client
   npm install
   npm run dev
   ```
5. Open <http://localhost:5173>.

**Admin login:** `admin@campus.edu` / `admin123` (created by `npm run seed`). Students create their own accounts with **Sign up**.

## Tests

```powershell
cd server
npm test
```

There are 10 API tests. They run against an in-memory MongoDB, so your real data is never touched. The first run downloads a MongoDB binary.

## REST API

Every `/api/issues` route needs the header `Authorization: Bearer <token>`.

| Method | Route | Who | Purpose |
|---|---|---|---|
| POST | `/api/auth/register` | Public | Create a student account |
| POST | `/api/auth/login` | Public | Log in |
| GET | `/api/auth/me` | Logged in | Get the current user |
| GET | `/api/issues?status=&search=` | Logged in | List issues |
| POST | `/api/issues` | Logged in | Create an issue |
| GET | `/api/issues/:id` | Logged in | Issue details and timeline |
| POST | `/api/issues/:id/confirm` | Logged in | Confirm an existing issue |
| PATCH | `/api/issues/:id/assign` | Admin | Assign to a department |
| PATCH | `/api/issues/:id/status` | Admin | Change status (optional note) |

Error status codes: **400** validation failed or bad id · **401** not logged in · **403** student tried an admin action · **404** not found · **409** duplicate email or second confirm · **500** unexpected error

## Screenshots

| Issue list | Admin view | Mobile |
|---|---|---|
| ![](docs/screenshots/dashboard.png) | ![](docs/screenshots/admin.png) | ![](docs/screenshots/mobile.png) |
