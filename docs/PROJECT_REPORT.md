# SMART STUDENT MANAGEMENT SYSTEM (SSMS)

**Individual Minor Project, 5th Semester, Diploma in Computer Engineering**

Submitted by: ____________  Enrollment No: 239510307018
Guide: ____________  Institute:IPCOWALA INSTITUTE OF ENGINEERING & TECHNOLOGY   Academic Year: 2026-27

---

## 1. Abstract

The Smart Student Management System (SSMS) is a web-based application that gives a college one centralized platform to manage student information. It replaces paper registers with a secure digital system. The system supports three roles: Admin, Teacher and Student. The Admin manages students, teachers, departments, semesters, academic years and subjects. Teachers mark attendance and enter examination marks for their assigned subjects. Students view their own attendance, results and reports.

The application is built with React (Vite) on the frontend, Node.js and Express on the backend, and PostgreSQL as the database, accessed through the Prisma ORM. Security is provided by JWT authentication, bcrypt password hashing and role-based authorization enforced on the server. The system calculates attendance percentage, grades, pass/fail status, GPA and semester results automatically, shows real-time dashboards and charts, sends notifications for low attendance and published results, and exports reports in PDF and CSV format.

**Keywords:** Student management, attendance, examination, React, Node.js, Express, PostgreSQL, Prisma, JWT.

## 2. Introduction

Educational institutes handle large amounts of data: student records, attendance, marks and reports. Maintaining these manually in registers and spreadsheets is slow and error-prone. SSMS digitizes this work in one web application that is accessible from any browser.

The system is divided into modules: authentication, dashboards, student and teacher management, master data (department, semester, academic year, subject), attendance, examinations and marks, results, reports and analytics, notifications and user profile.

## 3. Problem Statement

In many colleges attendance and marks are kept on paper or in separate files. This causes:

- Duplicate and inconsistent records, and calculation mistakes
- Difficulty in finding a student's record quickly
- Students not knowing their attendance until it is too late
- Time-consuming report preparation
- No control over who can see or change data

A secure, centralized system is needed in which every user sees only what their role allows, and calculations are done automatically and consistently.

## 4. Objectives

1. Reduce manual paperwork.
2. Manage student information digitally.
3. Manage teachers, departments, semesters and subjects.
4. Track student attendance and calculate attendance percentage.
5. Manage examination marks, grades and results.
6. Generate student and subject performance reports (PDF and CSV).
7. Provide separate dashboards for Admin, Teacher and Student.
8. Improve organization and accessibility of data.
9. Provide secure, role-based access.

## 5. Existing System

| Area | Present situation |
|---|---|
| Records | Paper registers or separate spreadsheets |
| Attendance | Written by hand, percentage calculated manually |
| Marks | Entered in sheets, grades and results calculated manually |
| Access | No role-wise control, files can be changed by anyone |
| Reports | Prepared manually, takes much time |
| Student access | Students must ask staff for their attendance or marks |

**Limitations:** errors, duplication, no security, no history, slow reports.

## 6. Proposed System

SSMS stores everything in a relational PostgreSQL database and exposes it through a secured web application.

**Advantages**

- Single source of truth with database constraints (unique enrollment number, no duplicate attendance, marks never above maximum)
- Automatic calculation of percentage, grade, pass/fail, GPA
- Role-based dashboards and strict backend authorization
- Passwords and session tokens stored only as hashes
- Notifications and low-attendance warnings
- One-click PDF and CSV reports
- Activity log of important actions

## 7. Hardware Requirements

| Item | Minimum | Recommended |
|---|---|---|
| Processor | Dual core, 2 GHz | Quad core or better |
| RAM | 4 GB | 8 GB |
| Storage | 2 GB free | 5 GB free |
| Display | 1366 x 768 | 1920 x 1080 |
| Network | Local network or internet | Broadband |

Users need only a device with a modern web browser (mobile, tablet or PC).

## 8. Software Requirements

| Item | Used |
|---|---|
| Operating system | Windows 10/11 |
| Runtime | Node.js 22 LTS, npm |
| Database | PostgreSQL |
| Backend | Express.js, Prisma ORM 6, jsonwebtoken, bcrypt, express-validator, cors, cookie-parser, express-rate-limit, PDFKit |
| Frontend | React, Vite, React Router DOM, Axios, Bootstrap 5, Bootstrap Icons, Chart.js |
| Tools | VS Code, Git, GitHub, Postman, pgAdmin |
| Browser | Chrome, Edge or Firefox (latest) |

## 9. System Architecture

The system follows a three-tier architecture.

```mermaid
flowchart LR
    U[User: Admin / Teacher / Student] --> B[Browser]
    B --> F[React Frontend - Vite - port 5173]
    F -->|Axios, JSON, Bearer access token| A[Express API - port 5000]
    A --> V[Validators and Auth middleware]
    V --> C[Controllers]
    C --> S[Services]
    S --> P[Prisma ORM]
    P --> D[(PostgreSQL ssms_db)]
    A -. httpOnly cookie: refresh token .-> F
```

**Request flow:** Route -> Validator -> Authentication and role check -> Controller -> Service (Prisma) -> Response. Any error goes to a central error handler that returns one common JSON format.

**Authentication flow**

1. Login returns a short-lived access token (15 minutes, kept in browser memory) and a refresh token (7 days, in an httpOnly cookie).
2. Every API call sends the access token.
3. When it expires, the frontend calls `/auth/refresh`; the refresh token is rotated and only its hash is stored in the database.
4. Logout, deactivation and password change revoke the sessions.

## 10. Data Flow Diagram, Level 0 (Context Diagram)

```mermaid
flowchart LR
    AD[Admin] -->|Master data, users, marks override, grade rules| SYS((Smart Student Management System))
    TE[Teacher] -->|Attendance, exams, marks| SYS
    ST[Student] -->|Login, view requests| SYS
    SYS -->|Dashboards, reports, logs| AD
    SYS -->|Subject reports, sheets, results| TE
    SYS -->|Own attendance, results, reports, notifications| ST
```

## 11. Data Flow Diagram, Level 1

```mermaid
flowchart TB
    AD[Admin]
    TE[Teacher]
    ST[Student]

    P1((1.0 Authentication))
    P2((2.0 Student, Teacher and Master Data Management))
    P3((3.0 Attendance Management))
    P4((4.0 Exam, Marks and Results))
    P5((5.0 Reports and Analytics))
    P6((6.0 Notifications and Profile))

    D1[(D1 Users and Sessions)]
    D2[(D2 Academic Data)]
    D3[(D3 Attendance)]
    D4[(D4 Exams, Marks, Grade Rules)]
    D5[(D5 Notifications and Activity Logs)]

    AD & TE & ST -->|Credentials| P1
    P1 <--> D1
    P1 -->|Token| AD & TE & ST

    AD -->|Student, teacher, subject details| P2
    P2 <--> D2
    P2 --> D1
    P2 --> D5

    TE -->|Present / Absent| P3
    AD -->|Corrections| P3
    D2 -->|Enrolled students| P3
    P3 <--> D3
    P3 -->|Low attendance event| P6

    TE -->|Exam and marks| P4
    AD -->|Grade rules, publish| P4
    D2 -->|Enrolled students| P4
    P4 <--> D4
    P4 -->|Published event| P6
    P4 -->|Results| ST

    D3 --> P5
    D4 --> P5
    D2 --> P5
    P5 -->|Reports, PDF, CSV| AD & TE & ST

    P6 <--> D5
    P6 -->|Notifications| ST
    P6 -->|Activity logs| AD
```

## 12. ER Diagram

```mermaid
erDiagram
    USERS ||--o| STUDENTS : "has profile"
    USERS ||--o| TEACHERS : "has profile"
    USERS ||--o{ NOTIFICATIONS : receives
    USERS ||--o{ ACTIVITY_LOGS : performs
    USERS ||--o{ REFRESH_TOKENS : owns
    DEPARTMENTS ||--o{ STUDENTS : has
    DEPARTMENTS ||--o{ TEACHERS : has
    DEPARTMENTS ||--o{ SUBJECTS : has
    SEMESTERS ||--o{ STUDENTS : has
    SEMESTERS ||--o{ SUBJECTS : has
    ACADEMIC_YEARS ||--o{ STUDENTS : has
    STUDENTS ||--o{ STUDENT_SUBJECTS : enrolls
    SUBJECTS ||--o{ STUDENT_SUBJECTS : "enrolled in"
    TEACHERS ||--o{ TEACHER_SUBJECTS : teaches
    SUBJECTS ||--o{ TEACHER_SUBJECTS : "taught by"
    SUBJECTS ||--o{ ATTENDANCE_SESSIONS : has
    TEACHERS ||--o{ ATTENDANCE_SESSIONS : conducts
    ATTENDANCE_SESSIONS ||--o{ ATTENDANCE_RECORDS : contains
    STUDENTS ||--o{ ATTENDANCE_RECORDS : has
    SUBJECTS ||--o{ EXAMS : has
    EXAMS ||--o{ MARKS : contains
    STUDENTS ||--o{ MARKS : receives
```

`GRADE_RULES` is an independent configuration table (percentage to grade). `ACADEMIC_YEARS` is also linked to `STUDENT_SUBJECTS`, `TEACHER_SUBJECTS`, `ATTENDANCE_SESSIONS` and `EXAMS`.

## 13. Database Design

PostgreSQL, 17 tables managed by Prisma migrations. All tables have a primary key and created/updated timestamps (where relevant).

| # | Table | Purpose | Important columns and rules |
|---|---|---|---|
| 1 | users | Login accounts | email (unique), passwordHash (bcrypt), role (ADMIN/TEACHER/STUDENT), isActive |
| 2 | students | Student profile (1-to-1 with users) | userId (unique), enrollmentNo (unique), department, semester, academic year, isActive |
| 3 | teachers | Teacher profile (1-to-1 with users) | userId (unique), employeeCode (unique), department, designation |
| 4 | departments | Departments | name (unique), code (unique), isActive |
| 5 | semesters | Semesters | number (unique), name |
| 6 | academic_years | Academic years | name (unique), start/end date, isCurrent |
| 7 | subjects | Subjects | code (unique), department, semester, isActive |
| 8 | student_subjects | Enrollment (many-to-many) | unique (student, subject, academic year) |
| 9 | teacher_subjects | Teacher assignment (many-to-many) | unique (teacher, subject, academic year) |
| 10 | attendance_sessions | One lecture | unique (subject, date, lectureNo) |
| 11 | attendance_records | Present/Absent per student | unique (session, student), status |
| 12 | exams | Examination | type, maxMarks, passingMarks, isPublished |
| 13 | marks | Marks per student per exam | unique (exam, student), obtainedMarks |
| 14 | notifications | User alerts | user, type, title, message, isRead |
| 15 | activity_logs | Audit trail | user, action, entity, details, ip |
| 16 | refresh_tokens | Login sessions (extra table) | tokenHash (unique), expiresAt, revokedAt |
| 17 | grade_rules | Configurable grading (extra table) | grade (unique), minPercent (unique), gradePoint |

**Why the 2 extra tables:** `refresh_tokens` lets logout and deactivation really cancel a session (only the hash is stored). `grade_rules` makes grading configurable without changing code.

**Integrity rules in the database**

- Unique: enrollment number, email, employee code, subject/department codes
- No duplicate attendance for the same subject, date, lecture and student
- Foreign keys with RESTRICT (cannot delete a department/semester/year in use) and CASCADE (deleting a user removes its profile data)
- CHECK constraints: max marks > 0, 0 <= passing marks <= max marks, marks >= 0
- Trigger: obtained marks cannot exceed the exam's maximum marks

**Grading and result rules**

- Percentage = obtained / maximum x 100; grade = highest grade whose minimum percentage is reached (rules editable by Admin)
- Exam pass: obtained >= passing marks
- Subject pass: total marks of published exams >= total passing marks
- Semester result: PASS if all subjects pass, FAIL if any fails, INCOMPLETE if some subjects are not declared; GPA = average of subject grade points

## 14. Module Description

| Module | Description | Admin | Teacher | Student |
|---|---|---|---|---|
| Authentication | Login, logout, token refresh, rate limiting, change password | Yes | Yes | Yes |
| Dashboards | Real-time statistics from the database | Overall counts, chart, recent activity | Assigned subjects, enrollments | Profile, subjects, attendance summary |
| Student management | Add, edit, view, activate/deactivate, search, filter, pagination; automatic subject enrollment | Yes | No | No |
| Teacher management | Add, edit, activate/deactivate, assign subjects | Yes | No | No |
| Master data | Departments, semesters, academic years, subjects | Manage | View | View |
| Attendance | Sheet by subject/date/lecture, save, update, history, percentage, low-attendance report | All subjects | Own subjects (last 7 days) | View own |
| Examinations | Create exams, enter/edit marks, publish/unpublish, grade rules | All | Own subjects | No |
| Results | Individual, subject-wise, semester results | Yes | Subject-wise | Own results |
| Reports and analytics | Charts, student/subject reports, PDF and CSV export | All | Subject reports | Own report |
| Notifications | Low attendance, result published, bell icon, notifications page | Yes | Yes | Yes |
| Profile | Edit contact details, change password, admin password reset | Yes | Yes | Yes |
| Activity logs | Who did what, with filters | Yes | No | No |

## 15. Screenshots

(Insert the screenshots saved in `docs/screenshots/` here, with a caption under each.)

| Fig. | Screen |
|---|---|
| 1 | Login page |
| 2 | Admin dashboard |
| 3 | Students list with search and filters |
| 4 | Add student form |
| 5 | Student profile with enrolled subjects |
| 6 | Assign subjects to teacher |
| 7 | Subjects and departments |
| 8 | Mark attendance |
| 9 | Attendance report with low-attendance warning |
| 10 | Exams list and create exam |
| 11 | Marks entry with live percentage, grade and result |
| 12 | Grade rules |
| 13 | Semester results |
| 14 | Reports overview with charts |
| 15 | Generated PDF report |
| 16 | Teacher dashboard |
| 17 | Student dashboard |
| 18 | Student results |
| 19 | Notifications |
| 20 | Profile and change password |
| 21 | Activity logs |
| 22 | Dark mode |
| 23 | Mobile view |

## 16. Testing Documentation

### 16.1 Testing approach

| Type | Method | Tool |
|---|---|---|
| API / integration testing | Automated test scripts that call the API on a separate test database | Node.js test runner, Supertest |
| Security testing | Forged, expired and tampered tokens, role checks on every route, data isolation between users | Automated tests |
| Database constraint testing | Direct inserts that must be rejected by the database | Automated tests, psql |
| API smoke testing | Collection of 12 requests with built-in checks | Postman |
| Frontend testing | Manual checklists for forms, routes and responsive design | Browser, device toolbar |
| Build check | Compilation of the frontend and detection of missing imports | `npm run build` |

**Test environment:** the automated tests run on a separate database `ssms_test`. The test setup refuses to run if the database name does not end with `_test`, so real data is never changed. Before each test the tables are emptied and fresh sample data is created.

### 16.2 Automated test suites

| File | Covers |
|---|---|
| `auth.test.js` | Login, generic error message, JWT expiry, forged token, `alg: none`, role tampering, refresh token rotation, logout, change password |
| `ratelimit.test.js` | Login rate limit (429) |
| `permissions.test.js` | Role permission matrix for Admin, Teacher, Student and anonymous users |
| `isolation.test.js` | A student or teacher cannot read another user's data |
| `students.test.js` | Student CRUD, validation, duplicates, transaction rollback, search, filter, pagination, deactivate |
| `teachers.test.js` | Teacher CRUD, subject assignment |
| `masterdata.test.js` | Department, semester, academic year, subject rules |
| `attendance.test.js` | Marking, duplicate prevention, date rules, percentage, low-attendance notification, history |
| `marks.test.js` | Exam creation, marks validation, grade, pass/fail, publish workflow, subject and semester results, grade rules |
| `constraints.test.js` | Unique keys, foreign keys, cascade, CHECK constraints, marks trigger, password hashes |
| `reports.test.js` | Dashboards, statistics, CSV, PDF, CSV formula injection |
| `account.test.js` | Notifications, profile, admin password reset, activity logs, API basics, CORS |

Run: `npm test` inside the `server` folder.

### 16.3 Test cases (summary)

The **Result** column is to be filled after executing the tests.

| ID | Module | Test case | Expected result | Result |
|---|---|---|---|---|
| TC01 | Login | Valid credentials | Login succeeds, access token returned, no password hash in response | |
| TC02 | Login | Wrong password / unknown email | 401 with the same message in both cases | |
| TC03 | Login | Deactivated user | 403, login refused | |
| TC04 | Security | Expired / forged / fake token | 401 | |
| TC05 | Security | Student token calls an admin API | 403 | |
| TC06 | Security | Request without token | 401 | |
| TC07 | Session | Reuse of an old refresh token | 401 (token rotation) | |
| TC08 | Session | Logout, then refresh | 401 | |
| TC09 | Password | Change password | Old password stops working, other devices logged out | |
| TC10 | Student | Add student with valid data | Created, enrolled in subjects of the department and semester | |
| TC11 | Student | Duplicate enrollment number | 409 and no orphan user account | |
| TC12 | Student | Weak password | 400 with message | |
| TC13 | Student | Search, filter, pagination | Correct subset of records | |
| TC14 | Student | Deactivate student | Login and existing tokens blocked | |
| TC15 | Teacher | Add teacher, assign subjects | Teacher sees assigned subjects | |
| TC16 | Master data | Delete a department that is in use | Blocked (409) | |
| TC17 | Master data | Set new current academic year | Only one year is current | |
| TC18 | Attendance | Save attendance | Session and records created | |
| TC19 | Attendance | Save the same lecture again | Updated, no duplicate rows | |
| TC20 | Attendance | Future date | Blocked (400) | |
| TC21 | Attendance | Teacher, date older than 7 days | Blocked (403); admin allowed | |
| TC22 | Attendance | Teacher marks an unassigned subject | 403 | |
| TC23 | Attendance | 3 present out of 4, then 3 out of 5 | 75% (not low), then 60% (low) | |
| TC24 | Notification | Attendance falls below 75% | One notification, not repeated within 7 days | |
| TC25 | Exam | Passing marks left blank | 35% of maximum, rounded up | |
| TC26 | Exam | Passing marks greater than maximum | 400 | |
| TC27 | Marks | Marks above maximum or negative | 400, nothing saved | |
| TC28 | Marks | Marks exactly equal to maximum | Accepted | |
| TC29 | Marks | 16.5 out of 20 | 82.5%, grade A, Pass | |
| TC30 | Marks | Exactly passing marks / just below | Pass / Fail | |
| TC31 | Publish | Student views marks before publish | Not visible | |
| TC32 | Publish | Teacher edits after publish | 403; admin allowed | |
| TC33 | Result | Subject with two exams | Total marks compared with total passing marks | |
| TC34 | Result | Semester result of a class | Percentage, grade, GPA, Pass/Fail/Incomplete | |
| TC35 | Grades | Admin changes a grade rule | Grades are recalculated with the new rule | |
| TC36 | Database | Insert marks above maximum directly in the database | Rejected by trigger | |
| TC37 | Database | Insert duplicate attendance record | Rejected by unique constraint | |
| TC38 | Database | Inspect password column | Only bcrypt hashes | |
| TC39 | Reports | Download PDF and CSV | Valid files, correct data | |
| TC40 | Reports | Cell starting with `=` in CSV | Prefixed with `'` | |
| TC41 | Privacy | Student opens another student's report | 403 | |
| TC42 | Notification | Open another user's notification id | 404 | |
| TC43 | Frontend | Login form, add student form, marks entry validation | Clear error messages, no crash | |
| TC44 | Frontend | Backend stopped, press Save | "Cannot connect to the server" message | |
| TC45 | Frontend | Open an admin URL as a student | Redirected to own dashboard | |
| TC46 | Responsive | Mobile 375px, tablet 768px, laptop 1366px | Layout usable, tables scroll sideways | |

### 16.4 Test summary

| Item | Value |
|---|---|
| Automated tests executed | ________ |
| Passed | ________ |
| Failed | ________ |
| Manual test cases executed | ________ |
| Bugs found and fixed | ________ |

(Fill this table from the actual output of `npm test` and the manual testing. Do not write results that were not obtained.)

## 17. Limitations

1. Notifications are not real-time. The bell refreshes every 60 seconds. There is no email or SMS.
2. There is no "forgot password" by email. The administrator resets passwords.
3. After a password change, other devices keep a valid access token for up to 15 minutes (the natural life of a JWT), then they are logged out.
4. Marks cannot be cleared once saved, only changed. There is no "absent" status for an exam.
5. The subject pass rule is "total marks of all published exams >= total passing marks". Each exam is not required to be passed separately.
6. GPA is the simple average of subject grade points. Credits are not used.
7. PDF reports use the standard Helvetica font, so Gujarati or Hindi text will not display correctly in PDF (CSV supports Unicode). Charts are shown on screen but are not included in the PDF.
8. Reports are for the current academic year.
9. Teachers have no student-wise report, only subject reports.
10. Students cannot change their own email, enrollment number or department.
11. No file upload (profile photos, documents).
12. Frontend has no automated tests. It is checked manually.
13. The application is designed for a single college and a single database server. It has not been load-tested with a large number of users.
14. Attendance dates follow the server's local time zone.

## 18. Future Scope

- Email and SMS notifications, real-time notifications using WebSockets
- Forgot password with an email link, two-factor authentication
- Parent login with a view of the child's attendance and results
- Student photo and document upload
- Timetable management and leave applications
- Fee management and online payment
- Credit-based GPA / CGPA and printable marksheets with college letterhead
- Charts inside PDF reports and Unicode fonts for Gujarati and Hindi
- Bulk import of students and marks from Excel or CSV
- Automated frontend tests, continuous integration with GitHub Actions
- Docker deployment, cloud hosting and database backup automation
- Mobile application and multi-college (multi-tenant) support
- Predictive analytics to identify students at risk of failing

## 19. Conclusion

The Smart Student Management System fulfils the objectives set at the start of the project. It replaces manual registers with a secure, centralized web application for managing students, teachers, subjects, attendance, examinations, results and reports. Role-based access is enforced on the backend, passwords and session tokens are stored only as hashes, and important rules (unique enrollment number, no duplicate attendance, marks never above maximum) are protected by database constraints as well as application code.

The project was built phase by phase: environment setup, database design, backend architecture, authentication, frontend, management modules, attendance, examinations, reports, notifications and testing. While building it, the following skills were learned: relational database design with migrations, REST API design, JWT authentication with refresh tokens, React component design, input validation, report generation and writing automated tests.

The system works as a complete, usable application, and its limitations and future improvements are listed honestly in this report.

## 20. References

1. React documentation: https://react.dev
2. Vite documentation: https://vite.dev
3. Express.js documentation: https://expressjs.com
4. Node.js documentation: https://nodejs.org/docs
5. Node.js test runner: https://nodejs.org/api/test.html
6. PostgreSQL documentation: https://www.postgresql.org/docs
7. Prisma documentation: https://www.prisma.io/docs
8. JSON Web Token, RFC 7519: https://datatracker.ietf.org/doc/html/rfc7519
9. bcrypt package: https://www.npmjs.com/package/bcrypt
10. express-validator: https://express-validator.github.io
11. Bootstrap 5: https://getbootstrap.com/docs/5.3
12. Chart.js: https://www.chartjs.org/docs
13. PDFKit: https://pdfkit.org
14. React Router: https://reactrouter.com
15. Axios: https://axios-http.com/docs/intro
16. Supertest: https://github.com/ladjs/supertest
17. OWASP Cheat Sheet Series (authentication, session management, CSV injection): https://cheatsheetseries.owasp.org
18. Mermaid diagrams: https://mermaid.js.org