from uuid import UUID

from fastapi import HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.model.models import Department
from app.repositories.department_repository import DepartmentRepository
from app.schema.schemas import DepartmentCreate, DepartmentUpdate


class DepartmentService:
    def __init__(self):
        self.repository = DepartmentRepository()

    def create_department(self, db: Session, payload: DepartmentCreate):
        errors: list[dict[str, object]] = []
        if payload.name:
            existing_name = self.repository.get_by_name_case_insensitive(db, payload.name)
            if existing_name:
                errors.append({"loc": ["body", "name"], "msg": "This Department already exit", "type": "value_error"})

        if payload.code:
            existing_code = self.repository.get_by_code_case_insensitive(db, payload.code)
            if existing_code:
                errors.append({"loc": ["body", "code"], "msg": "This Code already exit", "type": "value_error"})

        if errors:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=errors)

        department = Department(**payload.model_dump())
        try:
            return self.repository.create(db, department)
        except IntegrityError as exc:
            db.rollback()
            raise HTTPException(status_code=409, detail="Department with that name or code already exists") from exc

    def list_departments(self, db: Session):
        return self.repository.get_all(db)

    def get_department(self, db: Session, department_id: UUID):
        department = self.repository.get_by_id(db, department_id)
        if not department:
            raise HTTPException(status_code=404, detail="Department not found")
        return department

    def update_department(self, db: Session, department_id: UUID, payload: DepartmentUpdate):
        department = self.get_department(db, department_id)
        errors: list[dict[str, object]] = []
        if payload.name is not None:
            existing_dept_name = self.repository.get_by_name_case_insensitive(db, payload.name)
            if existing_dept_name and existing_dept_name.id != department_id:
                errors.append({"loc": ["body", "name"], "msg": "This Department already exit", "type": "value_error"})

        if payload.code is not None:
            existing_dept_code = self.repository.get_by_code_case_insensitive(db, payload.code)
            if existing_dept_code and existing_dept_code.id != department_id:
                errors.append({"loc": ["body", "code"], "msg": "This Code already exit", "type": "value_error"})

        if errors:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=errors)

        update_data = payload.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(department, key, value)

        try:
            return self.repository.update(db, department)
        except IntegrityError as exc:
            db.rollback()
            raise HTTPException(status_code=409, detail="Department with that name or code already exists") from exc

    def delete_department(self, db: Session, department_id: UUID):
        department = self.get_department(db, department_id)
        if department.employees:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="This department cannot be deleted because it contains employees; please check the employee list and try again.",
            )
        self.repository.delete(db, department)
        return None

