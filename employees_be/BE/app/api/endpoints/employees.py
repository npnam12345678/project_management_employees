from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.schema.schemas import (
    EmployeeCreate,
    EmployeeRead,
    EmployeeUpdate,
)
from app.service.employee_service import EmployeeService

router = APIRouter(prefix="/employees", tags=["Employees"])
employee_service = EmployeeService()


@router.post("", response_model=EmployeeRead, status_code=status.HTTP_201_CREATED)
def create_employee(payload: EmployeeCreate, db: Session = Depends(get_db)):
    return employee_service.create_employee(db, payload)


@router.get("", response_model=list[EmployeeRead])
def list_employees(db: Session = Depends(get_db)):
    return employee_service.list_employees(db)


@router.get("/{employee_id}", response_model=EmployeeRead)
def get_employee(employee_id: UUID, db: Session = Depends(get_db)):
    return employee_service.get_employee(db, employee_id)


@router.put("/{employee_id}", response_model=EmployeeRead)
def update_employee(
    employee_id: UUID,
    payload: EmployeeUpdate,
    db: Session = Depends(get_db),
):
    return employee_service.update_employee(db, employee_id, payload)


@router.delete("/{employee_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_employee(employee_id: UUID, db: Session = Depends(get_db)):
    employee_service.delete_employee(db, employee_id)
    return None
