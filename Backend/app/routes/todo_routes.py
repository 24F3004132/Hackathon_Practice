from fastapi import APIRouter, HTTPException, status

from app.schemas.todo_schema import Todo, TodoCreate
from app.services.todo_service import (
    complete_todo,
    create_todo,
    delete_todo,
    get_completed_todos,
    get_todos,
)

router = APIRouter()


@router.post("", response_model=Todo, status_code=status.HTTP_201_CREATED)
def add_todo(todo_data: TodoCreate) -> Todo:
    return create_todo(todo_data)


@router.get("", response_model=list[Todo])
def list_todos() -> list[Todo]:
    return get_todos()


@router.get("/completed", response_model=list[Todo])
def list_completed_todos() -> list[Todo]:
    return get_completed_todos()


@router.post("/{todo_id}/complete", response_model=Todo)
def mark_todo_complete(todo_id: int) -> Todo:
    todo = complete_todo(todo_id)
    if todo is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Todo not found")
    return todo


@router.delete("/{todo_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_todo(todo_id: int) -> None:
    if not delete_todo(todo_id):
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Todo not found")