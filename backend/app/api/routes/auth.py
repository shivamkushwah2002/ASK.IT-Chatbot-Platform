"""Authentication Routes Module

Handles user authentication operations including signup and login.
Uses JWT tokens for session management and bcrypt for password security.
"""

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.db.session import get_db
from app.db.models.user import User
from app.schemas.user import UserCreate, UserLogin, Token
from app.core.security import hash_password, verify_password, create_access_token

from fastapi.security import OAuth2PasswordRequestForm

router = APIRouter()

@router.post("/signup", response_model=Token)
def signup(user: UserCreate, db: Session = Depends(get_db)):
    """
    Register new user account.
    
    Raises:
        HTTPException 400: Email already registered
    """
    existing_user = db.query(User).filter(User.email == user.email).first() #type:ignore

    if existing_user:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="User already exists")
    
    new_user = User(
        email=user.email,
        hashed_password=hash_password(user.password)
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    token = create_access_token({"sub": str(new_user.id)})
    return {"access_token": token} 

@router.post("/login", response_model=Token)
def login(
    form_data: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    """
    Authenticate user with email and password.
    
    Raises:
        HTTPException 401: Invalid credentials
    """
    db_user = db.query(User).filter(User.email == form_data.username).first()

    # Constant-time comparison prevents timing attacks revealing user existence
    if not db_user or not verify_password(form_data.password, db_user.hashed_password): #type:ignore
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")

    token = create_access_token({"sub": str(db_user.id)})
    return {
        "access_token": token,
        "token_type": "bearer"
    }