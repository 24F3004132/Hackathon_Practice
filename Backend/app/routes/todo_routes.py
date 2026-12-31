from fastapi import APIRouter, status

from app.schemas.todo_schema import Todo, TodoCreate
from app.services.todo_service import create_todo, get_todos

router = APIRouter()


@router.post("", response_model=Todo, status_code=status.HTTP_201_CREATED)
def add_todo(todo_data: TodoCreate) -> Todo:
    return create_todo(todo_data)


@router.get("", response_model=list[Todo])
def list_todos() -> list[Todo]:
    return get_todos()