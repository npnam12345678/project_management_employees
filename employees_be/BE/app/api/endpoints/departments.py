from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.schema.schemas import (
    DepartmentCreate,
    DepartmentRead,
    DepartmentUpdate,
)
from app.service.department_service import DepartmentService
from app.service.employee_service import EmployeeService

router = APIRouter(prefix="/departments", tags=["Departments"])
department_service = DepartmentService()
employee_service = EmployeeService()


@router.post("", response_model=DepartmentRead, status_code=status.HTTP_201_CREATED)
def create_department(payload: DepartmentCreate, db: Session = Depends(get_db)):
    return department_service.create_department(db, payload)


@router.get("", response_model=list[DepartmentRead])
def list_departments(db: Session = Depends(get_db)):
    return department_service.list_departments(db)


@router.get("/{department_id}", response_model=DepartmentRead)
def get_department(department_id: UUID, db: Session = Depends(get_db)):
    return department_service.get_department(db, department_id)


@router.get("/{department_id}/employees")
def get_department_employees(department_id: UUID, db: Session = Depends(get_db)):
    return employee_service.get_employees_by_department(db, department_id)


@router.put("/{department_id}", response_model=DepartmentRead)
def update_department(
    department_id: UUID,
    payload: DepartmentUpdate,
    db: Session = Depends(get_db),
):
    return department_service.update_department(db, department_id, payload)


@router.delete("/{department_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_department(department_id: UUID, db: Session = Depends(get_db)):
    department_service.delete_department(db, department_id)
    return None
