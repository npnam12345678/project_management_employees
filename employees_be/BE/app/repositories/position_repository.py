from uuid import UUID
from sqlalchemy.orm import Session
from app.model.models import Position

class PositionRepository:
    def get_all(self, db: Session):
        return db.query(Position).order_by(Position.position_name).all()

    def get_by_id(self, db: Session, position_id: UUID):
        return db.query(Position).filter(Position.id == position_id).first()

    def get_by_code(self, db: Session, position_code: str):
        return db.query(Position).filter(Position.position_code == position_code).first()

    def get_by_name(self, db: Session, position_name: str):
        return db.query(Position).filter(Position.position_name == position_name).first()

    def create(self, db: Session, position: Position):
        db.add(position)
        db.commit()
        db.refresh(position)
        return position

    def update(self, db: Session, position: Position):
        db.commit()
        db.refresh(position)
        return position

    def delete(self, db: Session, position: Position):
        db.delete(position)
        db.commit()
