from uuid import UUID

from sqlalchemy.orm import Session

from app.model.models import Account


class AccountRepository:
    def get_all(self, db: Session):
        return db.query(Account).order_by(Account.email).all()

    def get_by_id(self, db: Session, account_id: UUID):
        return db.query(Account).filter(Account.id == account_id).first()

    def get_by_email(self, db: Session, email: str):
        return db.query(Account).filter(Account.email == email).first()

    def create(self, db: Session, account: Account):
        db.add(account)
        db.commit()
        db.refresh(account)
        return account

    def update(self, db: Session, account: Account):
        db.commit()
        db.refresh(account)
        return account

    def delete(self, db: Session, account: Account):
        db.delete(account)
        db.commit()
