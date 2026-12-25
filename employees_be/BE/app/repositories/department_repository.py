from uuid import UUID

from sqlalchemy import func
from sqlalchemy.orm import Session

from app.model.models import Department


class DepartmentRepository:
    def get_all(self, db: Session):
        return db.query(Department).order_by(Department.name).all()

    def get_by_id(self, db: Session, department_id: UUID):
        return db.query(Department).filter(Department.id == department_id).first()

    def get_by_name_case_insensitive(self, db: Session, name: str):
        return db.query(Department).filter(func.lower(Department.name) == func.lower(name)).first()

    def get_by_code_case_insensitive(self, db: Session, code: str):
        return db.query(Department).filter(func.lower(Department.code) == func.lower(code)).first()

    def create(self, db: Session, department: Department):
        db.add(department)
        db.commit()
        db.refresh(department)
        return department

    def update(self, db: Session, department: Department):
        db.commit()
        db.refresh(department)
        return department

    def delete(self, db: Session, department: Department):
        db.delete(department)
        db.commit()
