from uuid import UUID

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.model.models import Department, Employee
from app.repositories.employee_repository import EmployeeRepository
from app.schema.schemas import EmployeeCreate, EmployeeUpdate


class EmployeeService:
    def __init__(self):
        self.repository = EmployeeRepository()

    def create_employee(self, db: Session, payload: EmployeeCreate):
        if self.repository.get_by_email(db, payload.email):
            raise HTTPException(status_code=409, detail="Employee with this email already exists")

        department = db.query(Department).filter(Department.id == payload.department_id).first()
        if not department:
            raise HTTPException(status_code=404, detail="Department not found")

        employee = Employee(**payload.model_dump())
        return self.repository.create(db, employee)

    def list_employees(self, db: Session):
        return self.repository.get_all(db)

    def get_employee(self, db: Session, employee_id: UUID):
        employee = self.repository.get_by_id(db, employee_id)
        if not employee:
            raise HTTPException(status_code=404, detail="Employee not found")
        return employee

    def get_employees_by_department(self, db: Session, department_id: UUID):
        department = db.query(Department).filter(Department.id == department_id).first()
        if not department:
            raise HTTPException(status_code=404, detail="Department not found")
        return self.repository.get_by_department(db, department_id)

    def update_employee(self, db: Session, employee_id: UUID, payload: EmployeeUpdate):
        employee = self.get_employee(db, employee_id)

        if payload.email:
            existing_employee = self.repository.get_by_email(db, payload.email)
            if existing_employee and existing_employee.id != employee.id:
                raise HTTPException(status_code=409, detail="Employee with this email already exists")

        if payload.department_id:
            department = db.query(Department).filter(Department.id == payload.department_id).first()
            if not department:
                raise HTTPException(status_code=404, detail="Department not found")

        update_data = payload.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(employee, key, value)

        return self.repository.update(db, employee)

    def delete_employee(self, db: Session, employee_id: UUID):
        employee = self.get_employee(db, employee_id)
        self.repository.delete(db, employee)
        return None
