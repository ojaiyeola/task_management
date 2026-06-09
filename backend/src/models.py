from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field, field_validator


class TaskCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)

    @field_validator("title")
    @classmethod
    def title_not_blank(cls, value: str) -> str:
        stripped = value.strip()
        if not stripped:
            raise ValueError("Title cannot be empty")
        return stripped


class TaskUpdate(BaseModel):
    title: str = Field(..., min_length=1, max_length=200)

    @field_validator("title")
    @classmethod
    def title_not_blank(cls, value: str) -> str:
        stripped = value.strip()
        if not stripped:
            raise ValueError("Title cannot be empty")
        return stripped


class TaskResponse(BaseModel):
    id: int
    title: str
    completed: bool
    created_at: datetime


class TaskStats(BaseModel):
    total: int
    completed: int
    pending: int


class ActivityEntry(BaseModel):
    timestamp: datetime
    action: str
    old_status: Optional[str] = None
    new_status: Optional[str] = None
    old_title: Optional[str] = None
    new_title: Optional[str] = None


class LoginRequest(BaseModel):
    email: str
    password: str


class LoginResponse(BaseModel):
    token: str
