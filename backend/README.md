# HRMS Lite Backend

A FastAPI-based REST API for managing employee records and attendance.

## Tech Stack

- **Framework**: FastAPI
- **Database**: PostgreSQL
- **ORM**: SQLAlchemy
- **Validation**: Pydantic

## Setup Instructions

### Prerequisites
- Python 3.9+
- PostgreSQL installed and running

### Installation

1. Clone the repository and navigate to the backend folder:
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

4. Set up your `.env` file:
```bash
cp .env.example .env
```

Edit `.env` and add your PostgreSQL connection string:
```
DATABASE_URL=postgresql://username:password@localhost:5432/hrms_db
FRONTEND_URL=http://localhost:3000
```

5. Create the database:
```bash
createdb hrms_db
```

6. Run the application:
```bash
uvicorn src.main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`

## API Endpoints

### Employee Management

- `POST /api/employees` - Create a new employee
- `GET /api/employees` - List all employees
- `GET /api/employees/{id}` - Get a specific employee
- `PUT /api/employees/{id}` - Update an employee
- `DELETE /api/employees/{id}` - Delete an employee

### Attendance Management

- `POST /api/attendance` - Mark attendance
- `GET /api/attendance` - List attendance records (with optional filters)
- `GET /api/attendance/{id}` - Get a specific attendance record
- `PUT /api/attendance/{id}` - Update an attendance record
- `DELETE /api/attendance/{id}` - Delete an attendance record

### Dashboard

- `GET /api/dashboard/stats` - Get dashboard statistics
- `GET /api/employees/{id}/stats` - Get employee statistics

## Error Handling

The API returns appropriate HTTP status codes:
- `200` - Success
- `400` - Bad request (validation errors)
- `404` - Not found
- `500` - Server error

All error responses include a meaningful error message.

## Database Schema

### Employees Table
- `id` (Primary Key)
- `employee_id` (Unique)
- `full_name`
- `email` (Unique)
- `department`
- `created_at`
- `updated_at`

### Attendance Table
- `id` (Primary Key)
- `employee_id` (Foreign Key)
- `date`
- `status` (present/absent)
- `created_at`
- `updated_at`
- Unique constraint on `(employee_id, date)`

## Validations

- Employee ID must be unique
- Email must be valid and unique
- Attendance date must be in valid date format
- Status must be either "present" or "absent"
- Cannot mark duplicate attendance for the same employee on the same date
