# Digital Attendance Management System — Admin + Faculty

## Roles

### Admin
- Add, edit and delete students.
- Create, edit and delete batches.
- Create, edit and delete venues and assign venues to batches.
- Create faculty accounts and assign batches.
- View attendance summary and absentees reports.
- Download attendance and absentees Excel reports.

### Faculty
- Can access only assigned batches.
- Select an assigned batch, venue and date.
- Mark each student Present or Absent and save attendance.
- View attendance history and individual Present/Absent statuses.
- Cannot manage students, batches, venues or faculty accounts.
- Cannot access reports or Excel downloads.

Role permissions are enforced by the Express backend, not only hidden in the React interface.

## Run on Windows / PowerShell

1. Start MongoDB.
2. Open this folder in VS Code.
3. Install dependencies from the project root:
   ```powershell
   npm run install-all
   ```
4. Create `server/.env` using `server/.env.example`. Set a private random `JWT_SECRET`.
5. Seed initial accounts, Batch 1, Batch 2, Common Venue and sample students:
   ```powershell
   npm run seed
   ```
6. Start frontend and backend:
   ```powershell
   npm run dev
   ```
7. Open `http://localhost:5173`.

## Demo accounts

- Admin: `admin@college.com` / `Admin@123`
- Faculty: `faculty@college.com` / `Faculty@123`

Change these demo passwords before using the system beyond local testing. The seed script creates the demo admin only if it does not already exist, and it updates the sample faculty's assigned batches.

## Notes

- Existing MongoDB data is preserved. The seed script upserts the initial sample students, batches and venue; it does not clear the database.
- Attendance is unique per batch and date. Saving attendance again for the same batch/date updates that session.
- A batch cannot be deleted while students remain assigned to it.
- Faculty accounts are created and managed by Admin.
