# Smart Student Management System (SSMS)

A full-stack web application to manage college student information: students, teachers, subjects, attendance, examinations, results and reports, with separate dashboards for **Admin**, **Teacher** and **Student**.

> 5th Semester Diploma in Computer Engineering: Individual Minor Project

## Features

- **Authentication:** JWT access token (15 min) + refresh token in an httpOnly cookie (hashed in database, rotated on every use), bcrypt password hashing, login rate limiting
- **Role-based access (enforced on the backend):** Admin, Teacher, Student
- **Management:** students, teachers, departments, semesters, academic years, subjects, teacher-subject assignment, automatic student enrollment
- **Attendance:** mark Present/Absent per subject, date and lecture; duplicate prevention; edit rules; percentage; low-attendance warning
- **Examinations:** exams (type, max/passing marks), marks entry with validation, grades from configurable grade rules, pass/fail, publish/unpublish workflow
- **Results:** student result, subject-wise result, semester result (percentage, grade, GPA)
- **Reports:** statistics, charts (Chart.js), student-wise and subject-wise reports, PDF and CSV export
- **Notifications:** low attendance and result published, bell icon with unread count
- **Others:** activity logs, profile update, password change, admin password reset, dark mode

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | React (Vite), JavaScript, Bootstrap 5, React Router, Axios, Chart.js |
| Backend | Node.js, Express.js |
| Database | PostgreSQL |
| ORM | Prisma 6 |
| Security | JWT, bcrypt, express-validator, cors, express-rate-limit |
| Reports | PDFKit, CSV |
| Tests | Node.js test runner, Supertest |

## Prerequisites

- Node.js 22 LTS (18+ also works)
- PostgreSQL (with `psql` available in PATH)
- Git

## Setup

### 1. Get the code and install packages

```powershell
git clone <repository-url> D:\smart-student-management
cd D:\smart-student-management\server
npm install
cd ..\client
npm install
```

### 2. Create the database

```powershell
psql -U postgres -c "CREATE DATABASE ssms_db;"
```

### 3. Environment files

```powershell
cd D:\smart-student-management\server
copy .env.example .env
cd ..\client
copy .env.example .env
```

Edit `server/.env` and set `DATABASE_URL` (your PostgreSQL password), `JWT_SECRET` (32+ random characters), `SEED_ADMIN_EMAIL` and `SEED_PASSWORD`. Generate a secret with:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### 4. Create tables and sample data

```powershell
cd D:\smart-student-management\server
npx prisma migrate deploy
npx prisma generate
npm run db:seed
npm run db:seed:grades
```

Use `migrate deploy` (not `migrate dev`) on a new machine.

### 5. Run

```powershell
# Terminal 1 (backend, http://localhost:5000)
cd D:\smart-student-management\server
npm run dev

# Terminal 2 (frontend, http://localhost:5173)
cd D:\smart-student-management\client
npm run dev
```

Open http://localhost:5173

## Sample logins (created by the seed script)

| Role | Email | Password |
|---|---|---|
| Admin | value of `SEED_ADMIN_EMAIL` | value of `SEED_PASSWORD` |
| Teacher | teacher@example.com | value of `SEED_PASSWORD` |
| Student | student@example.com | value of `SEED_PASSWORD` |

There is no public admin registration. Change these passwords for any real use.

## Folder structure

```
smart-student-management/
├── client/                React frontend
│   └── src/ components, pages, layouts, services, context, hooks, utils
├── server/
│   ├── prisma/            schema.prisma, migrations, seed scripts
│   ├── src/               config, routes, controllers, services,
│   │                      middleware, validators, utils, app.js
│   ├── tests/             automated tests + Postman collection
│   └── server.js
├── docs/                  project report, screenshots
└── README.md
```

Request flow: `Route -> Validator -> Controller -> Service (Prisma) -> Error handler`

## API overview (all under `/api`)

| Prefix | Purpose | Access |
|---|---|---|
| `/auth` | login, refresh, logout, me, change-password | public / logged in |
| `/users` | create admin, activate/deactivate, reset password | Admin |
| `/students`, `/teachers` | management, assign subjects | Admin |
| `/departments`, `/semesters`, `/academic-years`, `/subjects` | master data | read: all, write: Admin |
| `/attendance` | mark, sheet, history, report, my | Admin/Teacher, Student (`/my`) |
| `/exams`, `/grade-rules`, `/results` | exams, marks, grades, results | Admin/Teacher, Student (`/results/my`) |
| `/reports` | analytics, PDF/CSV export | Admin/Teacher/Student (role limited) |
| `/notifications`, `/profile`, `/activity-logs`, `/dashboard` | notifications, profile, logs, dashboards | logged in / Admin |

## Business rules

- Attendance % = (Present lectures / Eligible lectures) x 100. Low attendance: below `ATTENDANCE_MIN_PERCENT` (default 75).
- Teachers can mark/edit attendance only for their assigned subjects and only for the last `ATTENDANCE_EDIT_DAYS` days (default 7). Admin has no limit. Future dates are blocked.
- Obtained marks must be between 0 and maximum marks (checked in the backend and by a database trigger).
- Exam passing marks default to `DEFAULT_PASS_PERCENT` (35%) of maximum marks if not given.
- Students see marks only after the exam is published. After publishing, only Admin can edit marks.

## Tests (optional)

```powershell
psql -U postgres -c "CREATE DATABASE ssms_test;"
cd server
copy .env.test.example .env.test      # then set your password
npm run test:db:setup
npm test
```

Tests run only on a database whose name ends with `_test`.

## Security notes

- Never commit `.env` or `.env.test` (already in `.gitignore`).
- Passwords and refresh tokens are stored only as hashes.
- Role checks are done on every protected backend route.