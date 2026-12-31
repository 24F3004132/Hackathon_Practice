from datetime import date, datetime

from pydantic import BaseModel, Field


class TodoCreate(BaseModel):
    title: str = Field(min_length=1)
    deadline: date
    description: str


class Todo(TodoCreate):
    id: int
    created_at: datetime
    completed: bool = False
    completed_at: datetime | None = None