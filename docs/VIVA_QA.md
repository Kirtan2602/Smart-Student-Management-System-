# Viva Questions and Answers: SSMS

## A. Project basics

**1. What is your project?**
A web application that manages college student data: students, teachers, subjects, attendance, exams, results and reports, with separate logins for Admin, Teacher and Student.

**2. Why did you choose this project?**
Colleges still use registers and Excel files. They cause mistakes and are slow. A central system gives accuracy, security and quick reports.

**3. Which technologies did you use and why?**
React for the interface, Node.js and Express for the API, PostgreSQL for reliable relational data, Prisma to talk to the database safely, JWT and bcrypt for security. All are popular, free and well documented.

**4. Explain the architecture.**
Three tiers: React frontend, Express backend, PostgreSQL database. The request goes Route, Validator, Controller, Service, Prisma, Database. Errors go to one central error handler.

**5. What is the difference between frontend and backend?**
Frontend is what the user sees in the browser. Backend runs on the server, applies the rules, checks permissions and talks to the database.

## B. Database

**6. Why PostgreSQL and not MongoDB?**
Student data is highly related (student, subject, attendance, marks). A relational database gives foreign keys, unique constraints, transactions and joins, which keep data correct.

**7. What is Prisma and why use it?**
An ORM. We define tables in `schema.prisma`, and Prisma creates tables through migrations and gives safe queries. It protects from SQL injection because queries are parameterized.

**8. What is a migration?**
A versioned SQL file that changes the database structure. It lets us recreate the same database on another computer with `prisma migrate deploy`.

**9. Explain primary key and foreign key.**
A primary key uniquely identifies a row (for example `students.id`). A foreign key links to another table's primary key (for example `students.departmentId`), so a student cannot point to a department that does not exist.

**10. Which relationships do you have?**
One-to-one: user and student, user and teacher. One-to-many: department and students. Many-to-many: students and subjects through `student_subjects`, teachers and subjects through `teacher_subjects`.

**11. Which rules are enforced by the database?**
Unique enrollment number and email, no duplicate attendance for the same lecture and student, marks cannot be negative, passing marks cannot exceed maximum, and a trigger blocks obtained marks above maximum.

**12. What is a trigger?**
Database code that runs automatically before or after an insert or update. Ours checks that obtained marks do not exceed the exam's maximum marks.

**13. What is ON DELETE CASCADE and RESTRICT?**
Cascade deletes dependent rows (deleting a user removes the profile). Restrict blocks deletion if dependent rows exist (a department with students cannot be deleted).

**14. What is normalization?**
Organizing data to remove duplication. For example, department name is stored once in `departments`, and students only keep `departmentId`.

**15. Why two extra tables (`refresh_tokens`, `grade_rules`)?**
`refresh_tokens` allows real logout and session cancellation. `grade_rules` lets the admin change grading without changing code.

## C. Security

**16. How is the password stored?**
Hashed with bcrypt. Plain passwords are never stored. A hash cannot be reversed.

**17. Explain JWT.**
A signed token that carries the user id and role. The server verifies the signature on every request. Ours expires in 15 minutes.

**18. Why an access token and a refresh token?**
The short-lived access token limits damage if stolen. The refresh token (7 days) gets a new access token without a new login. It is kept in an httpOnly cookie, so JavaScript cannot read it, and only its hash is saved in the database.

**19. Why not store the token in localStorage?**
Any script injected into the page (XSS) could read localStorage. The access token stays in memory and the refresh token is in an httpOnly cookie.

**20. What is token rotation?**
Every refresh cancels the old refresh token and issues a new one. A stolen old token becomes useless.

**21. Difference between authentication and authorization?**
Authentication: who are you (login). Authorization: what are you allowed to do (role check).

**22. Why is the role checked on the backend?**
The frontend can be modified by anyone. Hiding a button is only for convenience. Real security is the backend check on every route. Our tests also confirm that a token claiming `ADMIN` for a student account is still refused, because the role is read from the database.

**23. What is the difference between 401 and 403?**
401: not logged in or invalid token. 403: logged in, but not permitted.

**24. How do you prevent brute force login?**
`express-rate-limit` allows only a limited number of login attempts per IP. The error message is the same for a wrong email or a wrong password.

**25. What is SQL injection and how is it prevented?**
Injecting SQL through input. Prisma uses parameterized queries, and express-validator checks the input.

**26. What is CORS?**
A browser rule that blocks requests from other origins. We allow only our frontend's URL.

**27. What is CSV injection?**
A cell starting with `=`, `+`, `-` or `@` may run as a formula in Excel. We prefix such cells with an apostrophe.

## D. Features and logic

**28. How is attendance percentage calculated?**
Present lectures divided by eligible lectures, multiplied by 100. Eligible lectures are those for which the student has a record.

**29. How do you prevent duplicate attendance?**
A unique constraint on (subject, date, lecture) for sessions and (session, student) for records. Saving again updates the same rows (upsert).

**30. Why can a teacher edit only the last 7 days?**
To protect records from late manipulation. The limit is configurable. Admin can correct older entries.

**31. How are grades decided?**
Percentage is compared with the `grade_rules` table, and the highest grade whose minimum percentage is reached is given. The admin can edit the rules.

**32. How is the semester result decided?**
PASS if all subjects pass, FAIL if any subject fails, INCOMPLETE if some subjects are not yet declared.

**33. Why publish results?**
Teachers can enter and correct marks privately. Students see marks only after publishing, and after that only admin can change them.

**34. What happens when a student is deactivated?**
Login is blocked, existing sessions are revoked, and old tokens stop working because the server checks the user's status on every request.

**35. What is a transaction? Where did you use it?**
A group of database steps that either all succeed or all fail. Creating a student creates the user, profile and enrollments together, so a failure leaves no half-created account.

**36. How are notifications created?**
After attendance is saved, students below the minimum get a low-attendance notification (not repeated within 7 days). When an exam is published, students with marks get a result notification.

**37. How did you generate the PDF?**
With PDFKit on the server. The browser downloads it through Axios as a blob, because the access token is in memory and a normal link cannot send it.

**38. What is pagination and why use it?**
Loading data page by page (`skip` and `take`). It keeps pages fast with many records.

## E. Frontend

**39. What is React and what are components?**
A JavaScript library for building interfaces from reusable components, such as StatCard, Pagination and FormModal.

**40. What is React Router and ProtectedRoute?**
React Router gives different pages for different URLs. ProtectedRoute redirects users who are not logged in or have the wrong role.

**41. What is a React hook? Which did you use?**
Functions like `useState`, `useEffect`, `useCallback`. We also made custom hooks: `useAuth`, `useFetch`, `useDebounce`, `useToast`, `useTheme`.

**42. What is Axios and the interceptor?**
Axios sends API requests. Our interceptor adds the token to each request, and on a 401 it refreshes the session once and retries.

**43. How is the page reload handled when the token is only in memory?**
On startup the app calls `/auth/refresh` using the httpOnly cookie and gets a new access token.

## F. Testing and honesty

**44. How did you test the project?**
Automated API tests with Supertest on a separate test database, Postman collection, and manual checklists for forms, roles and responsive design.

**45. Why a separate test database?**
Tests delete and recreate data. A separate database protects the real data. The test setup refuses to run unless the database name ends with `_test`.

**46. What are the limitations?**
No email or SMS, no forgot-password by email, no real-time notifications, no Gujarati text in PDFs, no frontend automated tests. (See the Limitations section.)

**47. What would you improve in the future?**
Parent login, email notifications, bulk import, credit-based CGPA, deployment with Docker and CI.

**48. What was the hardest part?**
(Answer from your own experience, for example: designing the secure refresh-token flow or the result calculation rules.)

**49. Can you explain any code you wrote?**
Be ready to open `attendance.service.js` or `auth.service.js` and explain the flow step by step.

**50. Is the project complete and tested?**
Say exactly what you did. Mention which tests you ran and which are only written, and do not claim more than is true.