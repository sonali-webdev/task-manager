# 📝 Team Task Manager (Full-Stack)

A full-stack web application where users can create projects, assign tasks, and track progress with **role-based access control (Admin/Member)**.

## 🌐 Live Demo

- **Frontend:** [https://task-manager-kappa-five-98.vercel.app](https://task-manager-kappa-five-98.vercel.app)
- **Backend API:** [https://task-manager-t39f.onrender.com](https://task-manager-t39f.onrender.com)

---

## 🚀 Key Features

### Authentication & Authorization

- User Signup/Login with JWT tokens
- Role-based access control (Admin/Member)
- Secure password hashing with bcryptjs
- Persistent login using localStorage

### 👑 Admin Features

- Create and manage projects
- Add team members to projects
- Create, edit, and delete tasks
- Assign tasks to team members
- Set task priority (Low/Medium/High)
- Set due dates for tasks
- View all tasks and projects

### 👤 Member Features

- View assigned tasks only
- Update task status (Todo → In Progress → Completed)
- View project details
- Dashboard with personal task overview

### 📊 Dashboard

- Total tasks count
- Pending tasks (Todo)
- In Progress tasks
- Completed tasks
- Overdue tasks detection
- Recent tasks list
- Projects overview

### 📁 Project Management

- Create projects (Admin only)
- Add/remove team members
- Project status tracking (Active/Completed/Archived)
- Member role assignment within projects

### 📋 Task Management

- Full CRUD operations
- Task assignment to team members
- Priority levels (Low/Medium/High)
- Status tracking (Todo/In Progress/Completed)
- Due date with overdue detection
- Filter tasks by status
- Edit and delete tasks (Admin only)

---

## 🛠️ Tech Stack

### Frontend

| Technology       | Purpose                       |
| ---------------- | ----------------------------- |
| React.js         | UI Library                    |
| React Router DOM | Client-side routing           |
| Axios            | HTTP requests to API          |
| Context API      | Global state management       |
| CSS3             | Styling and responsive design |

### Backend

| Technology    | Purpose               |
| ------------- | --------------------- |
| Node.js       | Runtime environment   |
| Express.js    | Web framework         |
| MongoDB Atlas | Cloud database        |
| Mongoose      | MongoDB ODM           |
| JWT           | Authentication tokens |
| bcryptjs      | Password hashing      |
| CORS          | Cross-origin requests |
| dotenv        | Environment variables |

### Deployment

| Service       | Purpose          |
| ------------- | ---------------- |
| Vercel        | Frontend hosting |
| Render        | Backend hosting  |
| MongoDB Atlas | Database hosting |
| GitHub        | Version control  |

---

## 📁 Project Structure

task-manager/
├── backend/
│ ├── middleware/
│ │ └── auth.js # JWT & role-based auth middleware
│ ├── models/
│ │ ├── User.js # User schema (name, email, role)
│ │ ├── Project.js # Project schema (name, members)
│ │ └── Task.js # Task schema (title, status, priority)
│ ├── routes/
│ │ ├── auth.js # Login/Signup endpoints
│ │ ├── projects.js # Project CRUD endpoints
│ │ ├── tasks.js # Task CRUD endpoints
│ │ └── users.js # User listing endpoint
│ ├── server.js # Express app entry point
│ ├── package.json
│ └── .env # Environment variables
│
├── frontend/
│ ├── src/
│ │ ├── context/
│ │ │ └── AuthContext.js # Global auth state
│ │ ├── components/
│ │ │ ├── Navbar.js # Navigation bar
│ │ │ ├── Navbar.css
│ │ │ └── PrivateRoute.js # Route protection
│ │ ├── pages/
│ │ │ ├── Login.js # Login page
│ │ │ ├── Signup.js # Signup page
│ │ │ ├── Dashboard.js # Dashboard page
│ │ │ ├── Projects.js # Projects page
│ │ │ ├── Tasks.js # Tasks page
│ │ │ ├── Auth.css # Auth pages styling
│ │ │ ├── Dashboard.css # Dashboard styling
│ │ │ ├── Projects.css # Projects styling
│ │ │ └── Tasks.css # Tasks styling
│ │ ├── App.js # Main app with routes
│ │ └── App.css # Global styles
│ ├── package.json
│ └── .env # API URL config
│
├── .gitignore
└── README.md

---

## 🔧 API Endpoints

### Auth Routes

| Method | Endpoint           | Description       | Access  |
| ------ | ------------------ | ----------------- | ------- |
| POST   | `/api/auth/signup` | Register new user | Public  |
| POST   | `/api/auth/login`  | Login user        | Public  |
| GET    | `/api/auth/me`     | Get current user  | Private |

### Project Routes

| Method | Endpoint                    | Description      | Access  |
| ------ | --------------------------- | ---------------- | ------- |
| GET    | `/api/projects`             | Get all projects | Private |
| POST   | `/api/projects`             | Create project   | Admin   |
| POST   | `/api/projects/:id/members` | Add member       | Admin   |
| DELETE | `/api/projects/:id`         | Delete project   | Admin   |

### Task Routes

| Method | Endpoint         | Description   | Access  |
| ------ | ---------------- | ------------- | ------- |
| GET    | `/api/tasks`     | Get all tasks | Private |
| POST   | `/api/tasks`     | Create task   | Admin   |
| PUT    | `/api/tasks/:id` | Update task   | Private |
| DELETE | `/api/tasks/:id` | Delete task   | Admin   |

### User Routes

| Method | Endpoint     | Description   | Access |
| ------ | ------------ | ------------- | ------ |
| GET    | `/api/users` | Get all users | Admin  |

---

## 🔐 Role-Based Access Control

┌─────────────────┬───────────────┬───────────────┐
│ Feature │ Admin (👑) │ Member (👤) │
├─────────────────┼───────────────┼───────────────┤
│ Create Project │ ✅ Yes │ ❌ No │
│ Delete Project │ ✅ Yes │ ❌ No │
│ Add Members │ ✅ Yes │ ❌ No │
│ Create Task │ ✅ Yes │ ❌ No │
│ Edit Task │ ✅ Yes │ ❌ No │
│ Delete Task │ ✅ Yes │ ❌ No │
│ Assign Task │ ✅ Yes │ ❌ No │
│ View All Tasks │ ✅ Yes │ ❌ Own Only │
│ Update Status │ ✅ Yes │ ✅ Own Tasks │
│ View Dashboard │ ✅ Full │ ✅ Limited │
└─────────────────┴───────────────┴───────────────┘

---

## ⚙️ Installation & Setup (Local Development)

### Prerequisites

- Node.js (v16+)
- MongoDB Atlas account
- Git

### Step 1 — Clone the repository

```bash
git clone https://github.com/sonali-webdev/task-manager.git
cd task-manager

Step 2 — Setup Backend
cd backend
npm install

Create backend/.env:
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key

Start backend:
npm run dev

Step 3 — Setup Frontend
cd frontend
npm install

Create frontend/.env:
REACT_APP_API_URL=http://localhost:5000/api

Start frontend:
npm start

Step 4 — Open in browser
Frontend: http://localhost:3000
Backend:  http://localhost:5000

🧪 Test Credentials
Admin Account
Email:    testadmin@gmail.com
Password: admin123456
Role:     Admin 👑

Member Account
Email:    member@gmail.com
Password: member123456
Role:     Member 👤

🔄 Deployment
Backend (Render)
Frontend (Vercel)

👩‍💻 Developer
Sonali Gupta

GitHub: @sonali-webdev


```
