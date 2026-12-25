from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.api.deps import get_current_user
from app.core.security import create_access_token
from app.database import get_db
from app.model.models import Account
from app.schema.schemas import AccountRead, LoginRequest, TokenResponse
from app.service.account_service import AccountService

router = APIRouter(prefix="/api/auth", tags=["Auth"])
account_service = AccountService()


@router.post("/login", response_model=TokenResponse, status_code=status.HTTP_200_OK)
def login(payload: LoginRequest, db: Session = Depends(get_db)):
    account = account_service.authenticate_account(db, payload.email, payload.password)
    if not account:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    access_token = create_access_token(
        data={"sub": str(account.id), "email": account.email}
    )
    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=AccountRead.model_validate(account),
    )


@router.get("/me", response_model=AccountRead)
def get_current_account_profile(current_user: Account = Depends(get_current_user)):
    return current_user
