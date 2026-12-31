from datetime import date

from pydantic import BaseModel, Field


class TodoCreate(BaseModel):
    title: str = Field(min_length=1)
    deadline: date
    description: str


class Todo(TodoCreate):
    id: int