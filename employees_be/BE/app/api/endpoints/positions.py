from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.schema.schemas import (
    PositionCreate,
    PositionRead,
    PositionUpdate,
)
from app.service.position_service import PositionService

router = APIRouter(prefix="/positions", tags=["Positions"])
position_service = PositionService()


@router.post("", response_model=PositionRead, status_code=status.HTTP_201_CREATED)
def create_position(payload: PositionCreate, db: Session = Depends(get_db)):
    return position_service.create_position(db, payload)


@router.get("", response_model=list[PositionRead])
def list_positions(db: Session = Depends(get_db)):
    return position_service.list_positions(db)


@router.get("/{position_id}", response_model=PositionRead)
def get_position(position_id: UUID, db: Session = Depends(get_db)):
    return position_service.get_position(db, position_id)


@router.put("/{position_id}", response_model=PositionRead)
def update_position(
    position_id: UUID,
    payload: PositionUpdate,
    db: Session = Depends(get_db),
):
    return position_service.update_position(db, position_id, payload)


@router.delete("/{position_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_position(position_id: UUID, db: Session = Depends(get_db)):
    position_service.delete_position(db, position_id)
    return None
