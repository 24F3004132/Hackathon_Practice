from datetime import date, datetime, timedelta, timezone

from app.schemas.todo_schema import Todo, TodoCreate

_seeded_at = datetime.now(timezone.utc)
_sample_todos = [
    ("Plan the week", "Review priorities and schedule the main tasks.", 1, False),
    ("Finish project draft", "Complete the first draft and share it for feedback.", 3, False),
    ("Organize workspace", "Sort project files and archive old documents.", 5, False),
    ("Set up development tools", "Install dependencies and verify the local setup.", -1, True),
    ("Review meeting notes", "Capture action items from the latest team meeting.", -2, True),
]
_todos: list[Todo] = [
    Todo(
        id=index,
        title=title,
        description=description,
        deadline=date.today() + timedelta(days=deadline_offset),
        created_at=_seeded_at,
        completed=completed,
        completed_at=_seeded_at if completed else None,
    )
    for index, (title, description, deadline_offset, completed) in enumerate(_sample_todos, start=1)
]
_next_id = len(_todos) + 1


class CompletedTodoError(Exception):
    pass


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


def update_todo(todo_id: int, todo_data: TodoCreate) -> Todo | None:
    for index, todo in enumerate(_todos):
        if todo.id == todo_id:
            if todo.completed:
                raise CompletedTodoError
            _todos[index] = todo.model_copy(update=todo_data.model_dump())
            return _todos[index]
    return None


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