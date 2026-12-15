# TaskFlow — Student Academic & Life Management System (MERN Stack)

A modern, full-stack **Student Task Manager & Academic Productivity Suite** built with the **MERN Stack** (**MongoDB**, **Express.js**, **React.js + Vite**, **Node.js**), **Bootstrap 5**, and **Framer Motion**.

Designed as an **MCA Final Year Project** at **KIET Deemed-to-be University (MCA Semester III, Section A)** by **Aman Prajapati**, TaskFlow brings together task management, Cyber Vidya attendance & leave planning, weekly timetable, Moodle coursework, previous year question papers (PYQs), subject-wise PDF notes, SGPA calculator, and campus placement tracking in one unified, calm sage-and-pastel SaaS dashboard.

---

## Key Features

### Dashboard & Task Management
- **Calm Sage & Pastel SaaS Dashboard:** 2-column productivity layout with Today's Reminder, animated Daily Academic cards, SVG Completion Progress ring, Quick Actions, Pomodoro Focus Timer, and Upcoming Deadlines timeline.
- **My Tasks (Priority-Sorted):** Create, edit, filter (Category, Priority, Status), search, and sort tasks with default **High → Medium → Low** priority ordering.
- **Smooth Animations:** Framer Motion page transitions (`AnimatePresence`), scroll-reveal cards, and animated progress bars.

### Academics Suite (KIET MCA III-A)
- **Attendance & Leave Planner:** Tracks overall and subject-wise attendance against the **75% minimum requirement**, calculates classes needed or safe bunks, displays Cyber Vidya status & CSV import, and includes an interactive **Leave Planner** to simulate missing any day's lectures before taking leave.
- **Weekly Timetable:** Exact time-wise weekly schedule grid (`09:10 AM – 04:50 PM`) with faculty legend, today's highlight, official timetable preview, and PDF/CSV/Image upload preview.
- **My Subjects & Syllabus Tracker:** Enrolled courses with credits, faculty coordinators, and interactive unit-by-unit syllabus checkboxes persisted to MongoDB.
- **Moodle Coursework:** Unified assignment & Moodle submission tracker with pending submissions, required file formats, last dates, CSV import, and submission history.
- **Previous Year Question Papers (PYQ):** Last 2 years (**2025-26** & **2024-25**) of **MSE-1, MSE-2, and ESE** papers per subject with instant **Open PDF** and **Download PDF** support.
- **Notes & Resources + SGPA Calculator:** Subject-wise color-coded revision notes with **Download PDF** export and an interactive **Semester SGPA Calculator**.
- **Study Planner:** Built-in 25-minute Focus / 5-minute Break Pomodoro timer and recommended daily study blocks.

### Career & Placement Suite
- **Placement Dashboard:** CGPA overview, interactive placement readiness checklist, and active drive highlights.
- **Company Tracker:** Campus-visiting companies (`TCS Digital`, `Accenture`, `Capgemini`, `Cognizant GenC Next`) with eligibility criteria, packages, selection rounds, and 1-click **Apply & Track**.
- **Job Applications:** Full application pipeline tracker (`Wishlist`, `Applied`, `Online Test`, `Interview`, `Offer`, `Rejected`).
- **Placement & College Emails:** Smart email classification (`College`, `Assignments`, `Placements`, `Interviews`, `Important`, `General`) with 1-click confirmation to save extracted deadlines into Moodle.

### Authentication & Security
- **JWT Authentication & `bcryptjs`:** Secure registration, login with "Remember me", protected API routes, user-isolated MongoDB records, and profile/password management.
- **1-Click Demo Student Login:** Pre-seeded **Aman Prajapati** (`aman.prajapati@kiet.edu` / `aman123`) account for instant project demonstrations.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18 (Vite), React Router DOM, Bootstrap 5, Framer Motion, Axios, React Icons |
| **Backend** | Node.js, Express.js, REST APIs, JWT (`jsonwebtoken`), `bcryptjs`, `express-validator` |
| **Database** | MongoDB, Mongoose (with automatic persistent local storage fallback in development) |

---

## Project Structure

```text
student-task-manager/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── academicController.js
│   │   ├── authController.js
│   │   ├── noteController.js
│   │   ├── subjectController.js
│   │   ├── taskController.js
│   │   └── userController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── errorMiddleware.js
│   │   └── validateMiddleware.js
│   ├── models/
│   │   ├── Assignment.js
│   │   ├── EmailItem.js
│   │   ├── Note.js
│   │   ├── Placement.js
│   │   ├── Subject.js
│   │   ├── Task.js
│   │   └── User.js
│   ├── routes/
│   │   ├── academicRoutes.js
│   │   ├── authRoutes.js
│   │   ├── noteRoutes.js
│   │   ├── subjectRoutes.js
│   │   ├── taskRoutes.js
│   │   └── userRoutes.js
│   ├── tests/
│   │   └── api.test.js
│   ├── utils/
│   │   └── seedStudentData.js
│   ├── .env.example
│   ├── app.js
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   │   └── images/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── context/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
├── package.json
└── README.md
```

---

## Installation & Setup

### Prerequisites
- **Node.js** v18+ and **npm** v9+
- **MongoDB** (Local MongoDB or MongoDB Atlas URI — in development mode, the backend also supports automatic persistent local MongoDB storage if no external server is running)

### Quick Start (Frontend + Backend Together)

```bash
git clone https://github.com/amanprajapati001/Student-Task-Manager.git
cd Student-Task-Manager
npm run install:all
cp backend/.env.example backend/.env
npm run dev
```

- **Frontend:** [http://localhost:5173](http://localhost:5173)
- **Backend API:** [http://localhost:5001](http://localhost:5001)

### Running Tests & Production Build

```bash
# Run backend API integration tests
npm test

# Build frontend for production
npm run build
```

---

## Environment Variables (`backend/.env`)

```env
PORT=5001
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/student_task_manager
JWT_SECRET=replace_with_a_strong_random_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

---

## Author

**Aman Prajapati**  
MCA Final Year Project — Department of Computer Applications  
KIET Deemed-to-be University, Delhi-NCR, Ghaziabad
