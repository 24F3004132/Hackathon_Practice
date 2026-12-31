from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes.todo_routes import router as todo_router

app = FastAPI(title="Todo API")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Content-Type"],
)
app.include_router(todo_router, prefix="/todos", tags=["todos"])