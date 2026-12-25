from uuid import UUID
from fastapi import HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.model.models import Position
from app.repositories.position_repository import PositionRepository
from app.schema.schemas import PositionCreate, PositionUpdate


class PositionService:
    def __init__(self):
        self.repository = PositionRepository()

    def create_position(self, db: Session, payload: PositionCreate):
        position = Position(**payload.model_dump())
        try:
            return self.repository.create(db, position)
        except IntegrityError as exc:
            db.rollback()
            raise HTTPException(status_code=409, detail="Position with that name or code already exists") from exc

    def list_positions(self, db: Session):
        return self.repository.get_all(db)

    def get_position(self, db: Session, position_id: UUID):
        position = self.repository.get_by_id(db, position_id)
        if not position:
            raise HTTPException(status_code=404, detail="Position not found")
        return position

    def update_position(self, db: Session, position_id: UUID, payload: PositionUpdate):
        position = self.get_position(db, position_id)
        update_data = payload.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            setattr(position, key, value)

        try:
            return self.repository.update(db, position)
        except IntegrityError as exc:
            db.rollback()
            raise HTTPException(status_code=409, detail="Position with that name or code already exists") from exc

    def delete_position(self, db: Session, position_id: UUID):
        position = self.get_position(db, position_id)
        self.repository.delete(db, position)
        return None
