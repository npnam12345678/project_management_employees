from uuid import UUID

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.schema.schemas import (
    AccountCreate,
    AccountRead,
    AccountUpdate,
)
from app.service.account_service import AccountService

router = APIRouter(prefix="/accounts", tags=["Accounts"])
account_service = AccountService()


@router.post("", response_model=AccountRead, status_code=status.HTTP_201_CREATED)
def create_account(payload: AccountCreate, db: Session = Depends(get_db)):
    return account_service.create_account(db, payload)


@router.get("", response_model=list[AccountRead])
def list_accounts(db: Session = Depends(get_db)):
    return account_service.list_accounts(db)


@router.get("/{account_id}", response_model=AccountRead)
def get_account(account_id: UUID, db: Session = Depends(get_db)):
    return account_service.get_account(db, account_id)


@router.put("/{account_id}", response_model=AccountRead)
def update_account(
    account_id: UUID,
    payload: AccountUpdate,
    db: Session = Depends(get_db),
):
    return account_service.update_account(db, account_id, payload)


@router.delete("/{account_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_account(account_id: UUID, db: Session = Depends(get_db)):
    account_service.delete_account(db, account_id)
    return None
