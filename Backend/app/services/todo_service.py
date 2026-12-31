from datetime import datetime, timezone

from app.schemas.todo_schema import Todo, TodoCreate

_todos: list[Todo] = []
_next_id = 1


def create_todo(todo_data: TodoCreate) -> Todo:
    global _next_id

    todo = Todo(
        id=_next_id,
        created_at=datetime.now(timezone.utc),
        **todo_data.model_dump(),
    )
    _todos.append(todo)
    _next_id += 1
    return todo


def get_todos() -> list[Todo]:
    return list(_todos)


def get_completed_todos() -> list[Todo]:
    return [todo for todo in _todos if todo.completed]


def complete_todo(todo_id: int) -> Todo | None:
    for index, todo in enumerate(_todos):
        if todo.id == todo_id:
            if not todo.completed:
                _todos[index] = todo.model_copy(
                    update={"completed": True, "completed_at": datetime.now(timezone.utc)}
                )
            return _todos[index]
    return None


def delete_todo(todo_id: int) -> bool:
    for index, todo in enumerate(_todos):
        if todo.id == todo_id:
            _todos.pop(index)
            return True
    return False