# SchoolERP Attendance Management System

A modern, production-ready, full-stack Attendance Management System designed with a professional School ERP-style UI.

---

## 🚀 Technology Stack

### Frontend
- **React.js (Vite)**: Modern fast frontend framework.
- **Tailwind CSS v4**: Utility-first CSS compiling for styling, layout control, and custom glassmorphism.
- **React Router**: Single-page application routing.
- **Axios**: Promised-based HTTP requests with request and response interceptors.
- **React Hook Form**: Flexible form validation.
- **React Hot Toast**: Beautiful micro-animated toast notifications.
- **Recharts**: Responsive area and donut charts for admin statistics.
- **Lucide React**: Clean icons library.
- **jsPDF & jsPDF-AutoTable**: Client-side PDF generation.
- **XLSX (SheetJS)**: Client-side Excel spreadsheet creation.

### Backend
- **Node.js & Express.js**: RESTful API server.
- **MongoDB & Mongoose**: Schemas, compound indexes, and queries.
- **JSON Web Tokens (JWT)**: Secure stateless authentication.
- **Bcryptjs**: Robust password hashing.
- **Morgan & CORS**: Logging and Cross-Origin Resource Sharing.

---

## 📁 Directory Structure

```
d:\Attendance\
├── backend\
│   ├── src\
│   │   ├── config\            # Database configuration
│   │   ├── controllers\       # Express request handlers
│   │   ├── middleware\        # JWT protection & role authorization
│   │   ├── models\            # Mongoose MongoDB schemas
│   │   ├── routes\            # API route definitions
│   │   ├── utils\             # Utility helpers (JWT tokens)
│   │   └── server.js          # Backend server entry point
│   ├── .env.example
│   ├── .env
│   └── package.json
├── frontend\
│   ├── src\
│   │   ├── components\        # Common components (Sidebar, Navbar, Skeletons)
│   │   ├── context\           # Global authentication state
│   │   ├── pages\             # Dashboard and operational screens
│   │   ├── utils\             # Axios config and helper functions
│   │   ├── App.jsx            # Application Router
│   │   ├── index.css          # Tailwind and global styles
│   │   └── main.jsx           # Mounting entry point
│   ├── index.html
│   ├── vite.config.js         # Vite configuration with proxy settings
│   └── package.json
└── README.md
```

---

## 🔑 Default Credentials & Roles

The system supports two distinct roles:
1. **Admin**: Predefined administrator. (Cannot sign up manually).
2. **Teacher**: Standard user. Can sign up via the teacher registration page.

### Admin Credentials (Preseeded automatically at backend start):
- **Email**: `admin@school.com`
- **Password**: `Admin@123`

*Note: Credentials can be modified by updating the `ADMIN_EMAIL` and `ADMIN_PASSWORD` environment variables in `backend/.env`.*

---

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v18 or higher recommended)
- MongoDB instance running locally (default: `mongodb://localhost:27017`) or a MongoDB Atlas URI.

### Step 1: Clone and setup backend
1. Open a terminal and navigate to the `backend/` directory:
   ```bash
   cd backend
   ```
2. Create your `.env` file from the example:
   ```bash
   cp .env.example .env
   ```
3. Install backend dependencies:
   ```bash
   npm install
   ```
4. Seed and run the development server:
   ```bash
   npm run dev
   ```
   *The server starts on `http://localhost:5000` and seeds the admin credentials automatically.*

### Step 2: Setup frontend
1. Open a new terminal and navigate to the `frontend/` directory:
   ```bash
   cd frontend
   ```
2. Install frontend dependencies:
   ```bash
   npm install
   ```
3. Run the frontend development server:
   ```bash
   npm run dev
   ```
   *The Vite server starts on `http://localhost:5173`. API calls are proxied to the backend automatically.*

---

## 🔗 API Endpoints Documentation

### Authentication (`/api/auth`)
- `POST /signup` - Registers a new Teacher (returns status: Active, role: Teacher).
- `POST /login` - Log in for both roles. (Checks status, verifies password, signs JWT).

### Student Management (`/api/students`)
- `GET /` - Fetch all students (supports search, sort, pagination, and filter by class/section).
- `GET /meta/classes-sections` - Returns list of all classes and sections available in the roster.
- `GET /:id` - Retrieve details of a specific student.
- `POST /` - Add a student (Admin Only).
- `PUT /:id` - Edit a student's profile (Admin Only).
- `DELETE /:id` - Delete student and their attendance history (Admin Only).

### Staff Directory (`/api/teachers`)
- `GET /` - Fetch all teachers (Admin Only).
- `PUT /:id` - Update teacher name, email, or activation status (`Active`/`Inactive`) (Admin Only).
- `DELETE /:id` - Remove a teacher (Admin Only).

### Attendance (`/api/attendance`)
- `POST /mark` - Mark attendance for students (checks and prevents duplicates).
- `GET /` - Fetch students list showing their marked status for a class, section, and date.
- `PUT /edit` - Bulk update marked attendance logs (updates statuses).
- `GET /report` - Generate summary statistics and listings of present and absent students.
- `GET /dashboard/stats` - Fetch core metrics (counts, percentages, activities, and 7-day trend rates).

---

## 🎨 Layout and Design Features

- **Dark Mode Support**: Click the theme toggle icon in the top Navbar to seamlessly toggle between the dark and light styles.
- **Glassmorphism Panels**: Modern UI elements styled with soft borders, backdrops, and active gradients.
- **Responsive Navigation**: Sidebar collapses on mobile viewports to provide standard drawer overlays.
- **Loading Skeletons**: Tailored loader layouts for cards, tables, and graphs to prevent layout shifting.
- **Print Optimization**: Specific print CSS tags block navigational sidebars and filters from printing, rendering a clean paper layout.
