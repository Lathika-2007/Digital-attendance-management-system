                           Digital Attendance Management System

A full-stack web app for colleges to manage student attendance digitally, with two roles: Admin and Faculty.

Admin manages students, batches, venues, and faculty accounts, and can view/download attendance reports in Excel.
Faculty can only mark attendance (Present/Absent) for their assigned batches and view attendance history — they can't manage data or access reports.

Tech stack: React (frontend), Express/Node.js (backend), MongoDB (database), with JWT-based authentication.

Role-based access is enforced on the backend (not just hidden in the UI), so permissions can't be bypassed from the client side.
