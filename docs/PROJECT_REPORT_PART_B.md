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