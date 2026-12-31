from app.schemas.todo_schema import Todo, TodoCreate

_todos: list[Todo] = []
_next_id = 1


def create_todo(todo_data: TodoCreate) -> Todo:
    global _next_id

    todo = Todo(id=_next_id, **todo_data.model_dump())
    _todos.append(todo)
    _next_id += 1
    return todo


def get_todos() -> list[Todo]:
    return list(_todos)