# HRMS Lite - Human Resource Management System

A professional, full-stack Human Resource Management System built with modern technologies. This application allows admins to manage employee records and track daily attendance with an intuitive, responsive interface.

##  Features

### Employee Management
- Add new employees with unique IDs and email addresses
- View all employees in a searchable, sortable table
- View detailed employee information and attendance history
- Delete employees with confirmation
- Department-based organization

### Attendance Management
- Mark daily attendance (Present/Absent) for employees
- View attendance records with filtering options
- Filter by employee, date range
- Prevent duplicate attendance entries for the same date
- Track attendance per employee with statistics

### Dashboard & Analytics
- Real-time dashboard with key metrics
- Today's attendance summary with visual percentage
- Employee performance metrics
- Attendance rate tracking per employee
- Visual progress indicators

## 🛠 Tech Stack

### Frontend
- **React 18** - Modern UI library
- **Vite** - Fast build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **Axios** - HTTP client for API calls
- **React Router** - Client-side routing

### Backend
- **FastAPI** - Fast, modern Python web framework
- **SQLAlchemy** - SQL toolkit and ORM
- **PostgreSQL** - Relational database
- **Pydantic** - Data validation

##  Project Structure

```
hrms-lite/
├── backend/
│   ├── src/
│   │   ├── main.py              # FastAPI app and routes
│   │   ├── models.py            # Database models
│   │   ├── schemas.py           # Request/response schemas
│   │   ├── database.py          # Database connection
│   │   └── config.py            # Configuration
│   ├── requirements.txt         # Python dependencies
│   ├── .env.example            # Environment variables template
│   └── README.md               # Backend documentation
│
├── frontend/
│   ├── src/
│   │   ├── pages/              # Page components
│   │   │   ├── Dashboard.jsx
│   │   │   ├── Employees.jsx
│   │   │   ├── EmployeeDetail.jsx
│   │   │   └── Attendance.jsx
│   │   ├── components/         # Reusable components
│   │   │   ├── Button.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── Alert.jsx
│   │   │   ├── EmployeeForm.jsx
│   │   │   ├── AttendanceForm.jsx
│   │   │   └── ...
│   │   ├── services/           # API services
│   │   │   └── api.js
│   │   ├── App.jsx             # Main app component
│   │   ├── main.jsx            # Entry point
│   │   └── index.css           # Global styles
│   ├── package.json            # Node dependencies
│   ├── vite.config.js          # Vite configuration
│   ├── tailwind.config.js      # Tailwind configuration
│   ├── .env.example            # Environment variables template
│   └── README.md               # Frontend documentation
│
└── README.md                   # This file
```

##  Quick Start

### Prerequisites
- **Node.js 16+** and npm/yarn for frontend
- **Python 3.9+** for backend
- **PostgreSQL** database (local or remote)

### Backend Setup

1. Navigate to the backend folder:
   ```bash
   cd backend
   ```

2. Create a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Create `.env` file from template:
   ```bash
   cp .env.example .env
   ```

5. Configure your database connection in `.env`:
   ```
   DATABASE_URL=postgresql://username:password@localhost:5432/hrms_db
   FRONTEND_URL=http://localhost:3000
   ```

6. Create the database:
   ```bash
   createdb hrms_db
   ```

7. Run the backend server:
   ```bash
   uvicorn src.main:app --reload --port 8000
   ```

   The API will be available at `http://localhost:8000`

### Frontend Setup

1. Navigate to the frontend folder:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create `.env` file from template:
   ```bash
   cp .env.example .env
   ```

4. Update the API URL in `.env`:
   ```
   VITE_API_URL=http://localhost:8000/api
   ```

5. Start the development server:
   ```bash
   npm run dev
   ```

   The app will be available at `http://localhost:3000`

##  API Endpoints

### Employee Endpoints
- `POST /api/employees` - Create a new employee
- `GET /api/employees` - Get all employees
- `GET /api/employees/{id}` - Get specific employee
- `PUT /api/employees/{id}` - Update employee
- `DELETE /api/employees/{id}` - Delete employee
- `GET /api/employees/{id}/stats` - Get employee statistics

### Attendance Endpoints
- `POST /api/attendance` - Mark attendance
- `GET /api/attendance` - Get attendance records (with filters)
- `GET /api/attendance/{id}` - Get specific record
- `PUT /api/attendance/{id}` - Update attendance
- `DELETE /api/attendance/{id}` - Delete attendance
- **Query Parameters:**
  - `employee_id` - Filter by employee
  - `start_date` - Filter by start date (YYYY-MM-DD)
  - `end_date` - Filter by end date (YYYY-MM-DD)

### Dashboard Endpoints
- `GET /api/dashboard/stats` - Get dashboard statistics

##  Validations

### Employee Creation
- Employee ID must be unique
- Email must be valid and unique
- Full name is required
- Department is required

### Attendance Marking
- Employee must exist
- Date and status are required
- Status must be "present" or "absent"
- Cannot mark duplicate attendance for the same employee on the same date

## 🎨 UI Features

- Clean, Professional Design - Modern interface with consistent styling
- ouResponsive Layout - Works on desktop and mobile devices
- ouLoading States - User feedback during data fetching
- ouError Handling - Clear error messages for all operations
- ouEmpty States - Helpful messaging when no data exists
- ouSearch & Filter - Find employees and attendance records easily
- Confirmation Dialogs - Prevent accidental deletions

## 🔒 Security Features

- CORS properly configured
- Input validation on frontend and backend
- Parameterized queries prevent SQL injection
- Unique constraints on database level
- Admin-only system (no user authentication in this version)

## 📊 Database Schema

### Employees Table
```sql
CREATE TABLE employees (
  id SERIAL PRIMARY KEY,
  employee_id VARCHAR UNIQUE NOT NULL,
  full_name VARCHAR NOT NULL,
  email VARCHAR UNIQUE NOT NULL,
  department VARCHAR NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Attendance Table
```sql
CREATE TABLE attendance (
  id SERIAL PRIMARY KEY,
  employee_id INTEGER REFERENCES employees(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  status VARCHAR NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(employee_id, date)
);
```

## 🚢 Deployment

### Frontend Deployment (Vercel)
1. Push code to GitHub
2. Connect repository to Vercel
3. Set `VITE_API_URL` environment variable to your backend URL
4. Deploy with `npm run build`

### Backend Deployment (Railway/Render)
1. Push code to GitHub
2. Connect repository to Railway or Render
3. Set environment variables (DATABASE_URL, FRONTEND_URL)
4. Deploy Python application with gunicorn or similar

## 📝 Environment Variables

### Backend (.env)
```
DATABASE_URL=postgresql://username:password@host:5432/hrms_db
FRONTEND_URL=http://localhost:3000 (or your production URL)
ENV=development
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:8000/api (or your production backend URL)
```

##  Testing

### Manual Testing Checklist
- ✓ Add employee with valid data
- ✓ Search and filter employees
- ✓ View employee details and attendance
- ✓ Mark attendance for multiple employees
- ✓ Filter attendance by date range
- ✓ Delete employee and related records
- ✓ Dashboard statistics update correctly
- ✓ Error messages display for invalid input
- ✓ Duplicate validations work properly

##  Known Limitations

- Single admin user (no authentication required)
- No leave management system
- No payroll features
- No role-based access control
- Database reset deletes all data

##  Documentation

- [Backend README](/backend/README.md) - Detailed backend documentation
- [Frontend README](/frontend/README.md) - Detailed frontend documentation
