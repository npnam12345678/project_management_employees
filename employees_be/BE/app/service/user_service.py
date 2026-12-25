from uuid import UUID

from fastapi import HTTPException
from sqlalchemy.orm import Session

from app.core.security import hash_password, verify_password
from app.model.models import Account
from app.repositories.user_repository import AccountRepository
from app.schema.schemas import AccountCreate, AccountUpdate


class AccountService:
    def __init__(self):
        self.repository = AccountRepository()

    def create_account(self, db: Session, payload: AccountCreate):
        if self.repository.get_by_email(db, payload.email):
            raise HTTPException(status_code=409, detail="Account with this email already exists")

        account_payload = payload.model_dump(exclude={"password"})
        if getattr(payload, "password", None):
            account_payload["password_hash"] = hash_password(payload.password)

        account = Account(**account_payload)
        return self.repository.create(db, account)

    def list_accounts(self, db: Session):
        return self.repository.get_all(db)

    def get_account(self, db: Session, account_id: UUID):
        account = self.repository.get_by_id(db, account_id)
        if not account:
            raise HTTPException(status_code=404, detail="Account not found")
        return account

    def update_account(self, db: Session, account_id: UUID, payload: AccountUpdate):
        account = self.get_account(db, account_id)

        if payload.email:
            existing_account = self.repository.get_by_email(db, payload.email)
            if existing_account and existing_account.id != account.id:
                raise HTTPException(status_code=409, detail="Account with this email already exists")

        update_data = payload.model_dump(exclude_unset=True, exclude={"password"})
        if getattr(payload, "password", None):
            update_data["password_hash"] = hash_password(payload.password)

        for key, value in update_data.items():
            setattr(account, key, value)

        return self.repository.update(db, account)

    def authenticate_account(self, db: Session, email: str, password: str):
        account = self.repository.get_by_email(db, email)
        if not account:
            return None

        if not verify_password(password, account.password_hash):
            return None

        return account

    def delete_account(self, db: Session, account_id: UUID):
        account = self.get_account(db, account_id)
        self.repository.delete(db, account)
        return None
