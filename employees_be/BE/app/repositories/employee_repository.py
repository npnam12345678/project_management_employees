from uuid import UUID

from sqlalchemy.orm import Session

from app.model.models import Employee


class EmployeeRepository:
    def get_all(self, db: Session):
        return db.query(Employee).order_by(Employee.email).all()

    def get_by_id(self, db: Session, employee_id: UUID):
        return db.query(Employee).filter(Employee.id == employee_id).first()

    def get_by_email(self, db: Session, email: str):
        return db.query(Employee).filter(Employee.email == email).first()

    def get_by_department(self, db: Session, department_id: UUID):
        return db.query(Employee).filter(Employee.department_id == department_id).all()

    def create(self, db: Session, employee: Employee):
        db.add(employee)
        db.commit()
        db.refresh(employee)
        return employee

    def update(self, db: Session, employee: Employee):
        db.commit()
        db.refresh(employee)
        return employee

    def delete(self, db: Session, employee: Employee):
        db.delete(employee)
        db.commit()
