from datetime import datetime
from typing import Optional

from pydantic import BaseModel, EmailStr, Field


class UserRegister(BaseModel):
    username: str = Field(min_length=3, max_length=50)
    email: EmailStr
    password: str = Field(min_length=6)


class UserLogin(BaseModel):
    username: str
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str


class PhotoUpdate(BaseModel):
    title: str = Field(min_length=1, max_length=255)
    description: Optional[str] = None


class PhotoOut(BaseModel):
    id: int
    title: str
    description: Optional[str]
    image_url: str
    uploaded_at: datetime
    user_id: int

    class Config:
        from_attributes = True
