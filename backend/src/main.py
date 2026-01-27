from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from sqlalchemy import func, and_
from datetime import date, datetime
import sys
import os

sys.path.insert(0, os.path.dirname(__file__))

from database import engine, get_db, Base
from config import settings
import models
import schemas

# Create tables
try:
    Base.metadata.create_all(bind=engine)
except Exception as e:
    print(f"❌ DATABASE CONNECTION ERROR: {e}")
    # We continue so the app doesn't crash immediately, giving a chance to see the error on /api/health if needed
    pass

app = FastAPI(title="HRMS Lite API", version="1.0.0")

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*", "https://hrms-lite-assignment-hy4uywuwb.vercel.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==================== Employee Endpoints ====================

@app.post("/api/employees", response_model=schemas.EmployeeResponse)
def create_employee(employee: schemas.EmployeeCreate, db: Session = Depends(get_db)):
    # Check if employee_id already exists
    db_employee_id = db.query(models.Employee).filter(models.Employee.employee_id == employee.employee_id).first()
    if db_employee_id:
        raise HTTPException(status_code=400, detail="Employee ID already exists")
    
    # Check if email already exists
    db_email = db.query(models.Employee).filter(models.Employee.email == employee.email).first()
    if db_email:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    db_employee = models.Employee(**employee.dict())
    db.add(db_employee)
    db.commit()
    db.refresh(db_employee)
    return db_employee

@app.get("/api/employees", response_model=list[schemas.EmployeeResponse])
def get_employees(db: Session = Depends(get_db)):
    employees = db.query(models.Employee).all()
    return employees

@app.get("/api/employees/{employee_id}", response_model=schemas.EmployeeResponse)
def get_employee(employee_id: int, db: Session = Depends(get_db)):
    employee = db.query(models.Employee).filter(models.Employee.id == employee_id).first()
    if not employee:
        raise HTTPException(status_code=404, detail="Employee not found")
    return employee

@app.put("/api/employees/{employee_id}", response_model=schemas.EmployeeResponse)
def update_employee(employee_id: int, employee: schemas.EmployeeUpdate, db: Session = Depends(get_db)):
    db_employee = db.query(models.Employee).filter(models.Employee.id == employee_id).first()
    if not db_employee:
        raise HTTPException(status_code=404, detail="Employee not found")
    
    # Check email uniqueness if updating email
    if employee.email and employee.email != db_employee.email:
        existing = db.query(models.Employee).filter(models.Employee.email == employee.email).first()
        if existing:
            raise HTTPException(status_code=400, detail="Email already registered")
    
    update_data = employee.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_employee, field, value)
    
    db.commit()
    db.refresh(db_employee)
    return db_employee

@app.delete("/api/employees/{employee_id}")
def delete_employee(employee_id: int, db: Session = Depends(get_db)):
    employee = db.query(models.Employee).filter(models.Employee.id == employee_id).first()
    if not employee:
        raise HTTPException(status_code=404, detail="Employee not found")
    
    db.delete(employee)
    db.commit()
    return {"message": "Employee deleted successfully"}

# ==================== Attendance Endpoints ====================

@app.post("/api/attendance", response_model=schemas.AttendanceResponse)
def mark_attendance(attendance: schemas.AttendanceCreate, db: Session = Depends(get_db)):
    # Check if employee exists
    employee = db.query(models.Employee).filter(models.Employee.id == attendance.employee_id).first()
    if not employee:
        raise HTTPException(status_code=404, detail="Employee not found")
    
    # Check if attendance already exists for this date
    existing = db.query(models.Attendance).filter(
        and_(
            models.Attendance.employee_id == attendance.employee_id,
            models.Attendance.date == attendance.date
        )
    ).first()
    
    if existing:
        raise HTTPException(status_code=400, detail="Attendance already marked for this date")
    
    db_attendance = models.Attendance(
        employee_id=attendance.employee_id,
        date=attendance.date,
        status=models.AttendanceStatus(attendance.status)
    )
    db.add(db_attendance)
    db.commit()
    db.refresh(db_attendance)
    return db_attendance

@app.get("/api/attendance", response_model=list[schemas.AttendanceDetailResponse])
def get_attendance(
    employee_id: int = Query(None),
    start_date: date = Query(None),
    end_date: date = Query(None),
    db: Session = Depends(get_db)
):
    query = db.query(models.Attendance)
    
    if employee_id:
        query = query.filter(models.Attendance.employee_id == employee_id)
    
    if start_date:
        query = query.filter(models.Attendance.date >= start_date)
    
    if end_date:
        query = query.filter(models.Attendance.date <= end_date)
    
    records = query.order_by(models.Attendance.date.desc()).all()
    return records

@app.get("/api/attendance/{attendance_id}", response_model=schemas.AttendanceDetailResponse)
def get_attendance_record(attendance_id: int, db: Session = Depends(get_db)):
    record = db.query(models.Attendance).filter(models.Attendance.id == attendance_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Attendance record not found")
    return record

@app.put("/api/attendance/{attendance_id}", response_model=schemas.AttendanceResponse)
def update_attendance(attendance_id: int, attendance: schemas.AttendanceUpdate, db: Session = Depends(get_db)):
    record = db.query(models.Attendance).filter(models.Attendance.id == attendance_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Attendance record not found")
    
    record.status = models.AttendanceStatus(attendance.status)
    db.commit()
    db.refresh(record)
    return record

@app.delete("/api/attendance/{attendance_id}")
def delete_attendance(attendance_id: int, db: Session = Depends(get_db)):
    record = db.query(models.Attendance).filter(models.Attendance.id == attendance_id).first()
    if not record:
        raise HTTPException(status_code=404, detail="Attendance record not found")
    
    db.delete(record)
    db.commit()
    return {"message": "Attendance record deleted successfully"}

# ==================== Dashboard Endpoints ====================

@app.get("/api/dashboard/stats", response_model=schemas.DashboardStats)
def get_dashboard_stats(db: Session = Depends(get_db)):
    total_employees = db.query(func.count(models.Employee.id)).scalar()
    total_attendance = db.query(func.count(models.Attendance.id)).scalar()
    
    today = date.today()
    present_today = db.query(func.count(models.Attendance.id)).filter(
        and_(
            models.Attendance.date == today,
            models.Attendance.status == models.AttendanceStatus.PRESENT
        )
    ).scalar()
    
    absent_today = db.query(func.count(models.Attendance.id)).filter(
        and_(
            models.Attendance.date == today,
            models.Attendance.status == models.AttendanceStatus.ABSENT
        )
    ).scalar()
    
    return {
        "total_employees": total_employees or 0,
        "total_attendance_records": total_attendance or 0,
        "present_count_today": present_today or 0,
        "absent_count_today": absent_today or 0,
    }

@app.get("/api/employees/{employee_id}/stats")
def get_employee_stats(employee_id: int, db: Session = Depends(get_db)):
    employee = db.query(models.Employee).filter(models.Employee.id == employee_id).first()
    if not employee:
        raise HTTPException(status_code=404, detail="Employee not found")
    
    total_present = db.query(func.count(models.Attendance.id)).filter(
        and_(
            models.Attendance.employee_id == employee_id,
            models.Attendance.status == models.AttendanceStatus.PRESENT
        )
    ).scalar()
    
    total_absent = db.query(func.count(models.Attendance.id)).filter(
        and_(
            models.Attendance.employee_id == employee_id,
            models.Attendance.status == models.AttendanceStatus.ABSENT
        )
    ).scalar()
    
    return {
        "employee_id": employee_id,
        "employee_name": employee.full_name,
        "total_present": total_present or 0,
        "total_absent": total_absent or 0,
        "total_days": (total_present or 0) + (total_absent or 0),
    }

@app.get("/api/health")
def health_check():
    return {"message": "HRMS Lite API is running"}

# ==================== Static Files (Frontend) ====================

# Build path relative to this file (backend/src/main.py -> frontend/dist)
frontend_build_dir = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "frontend", "dist")

if os.path.exists(frontend_build_dir):
    # Mount assets folder
    app.mount("/assets", StaticFiles(directory=os.path.join(frontend_build_dir, "assets")), name="assets")

    # Catch-all route for SPA
    @app.get("/{full_path:path}")
    async def serve_spa(full_path: str):
        # Allow API calls to pass through
        if full_path.startswith("api"):
             raise HTTPException(status_code=404, detail="API route not found")
        
        # Check if file exists in build dir
        file_path = os.path.join(frontend_build_dir, full_path)
        if os.path.exists(file_path) and os.path.isfile(file_path):
            return FileResponse(file_path)
            
        # Fallback to index.html
        return FileResponse(os.path.join(frontend_build_dir, "index.html"))
else:
    print("⚠️ Frontend build directory not found. Please run 'npm run build' in frontend directory.")
