from pydantic import BaseModel, EmailStr, Field
from datetime import date, datetime
from typing import Optional, List

class EmployeeCreate(BaseModel):
    employee_id: str = Field(..., min_length=1)
    full_name: str = Field(..., min_length=1)
    email: EmailStr
    department: str = Field(..., min_length=1)

class EmployeeUpdate(BaseModel):
    full_name: Optional[str] = None
    email: Optional[EmailStr] = None
    department: Optional[str] = None

class EmployeeResponse(BaseModel):
    id: int
    employee_id: str
    full_name: str
    email: str
    department: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class AttendanceCreate(BaseModel):
    employee_id: int
    date: date
    status: str = Field(..., pattern="^(present|absent)$")

class AttendanceUpdate(BaseModel):
    status: str = Field(..., pattern="^(present|absent)$")

class AttendanceResponse(BaseModel):
    id: int
    employee_id: int
    date: date
    status: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True

class AttendanceDetailResponse(AttendanceResponse):
    employee: EmployeeResponse

class DashboardStats(BaseModel):
    total_employees: int
    total_attendance_records: int
    present_count_today: int
    absent_count_today: int
