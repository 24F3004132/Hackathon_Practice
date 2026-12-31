import { useEffect, useState, type FormEvent } from 'react'

type Todo = {
  id: number
  title: string
  description: string
  deadline: string
}

type TodoForm = {
  title: string
  description: string
  deadline: string
}

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000'
const emptyForm: TodoForm = { title: '', description: '', deadline: '' }

async function checkResponse(response: Response) {
  if (!response.ok) {
    const detail = await response.text()
    throw new Error(detail || `Request failed (${response.status})`)
  }
}

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : 'Something went wrong.'
}

export default function App() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [form, setForm] = useState<TodoForm>(emptyForm)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadTodos() {
      try {
        const response = await fetch(`${API_URL}/todos`)
        await checkResponse(response)
        setTodos((await response.json()) as Todo[])
      } catch (loadError) {
        setError(`Could not load todos: ${errorMessage(loadError)}`)
      } finally {
        setLoading(false)
      }
    }

    void loadTodos()
  }, [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      const response = await fetch(`${API_URL}/todos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      await checkResponse(response)
      const createdTodo = (await response.json()) as Todo
      setTodos((currentTodos) => [...currentTodos, createdTodo])
      setForm(emptyForm)
    } catch (submitError) {
      setError(`Could not create todo: ${errorMessage(submitError)}`)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12 text-slate-900">
      <div className="mx-auto max-w-2xl">
        <header className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-600">
            Stay on track
          </p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight">My todos</h1>
          <p className="mt-2 text-slate-600">Add a task and keep its deadline in view.</p>
        </header>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <h2 className="text-lg font-semibold">Add a todo</h2>
          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-slate-700">Title</span>
            <input
              required
              minLength={1}
              value={form.title}
              onChange={(event) => setForm({ ...form, title: event.target.value })}
              placeholder="What needs to get done?"
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-slate-700">Description</span>
            <textarea
              required
              value={form.description}
              onChange={(event) => setForm({ ...form, description: event.target.value })}
              rows={3}
              placeholder="Add a few details"
              className="w-full resize-y rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-sm font-medium text-slate-700">Deadline</span>
            <input
              required
              type="date"
              value={form.deadline}
              onChange={(event) => setForm({ ...form, deadline: event.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
            />
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="rounded-lg bg-indigo-600 px-4 py-2.5 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Adding...' : 'Add todo'}
          </button>
        </form>

        {error && (
          <p role="alert" className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <section className="mt-8" aria-labelledby="todo-list-heading">
          <div className="mb-4 flex items-center justify-between">
            <h2 id="todo-list-heading" className="text-xl font-semibold">
              Your tasks
            </h2>
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-medium text-indigo-700">
              {todos.length}
            </span>
          </div>

          {loading ? (
            <p className="text-slate-600">Loading todos...</p>
          ) : todos.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white px-5 py-8 text-center text-slate-600">
              No todos yet. Add one above to get started.
            </div>
          ) : (
            <ul className="space-y-3">
              {todos.map((todo) => (
                <li
                  key={todo.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <h3 className="font-semibold">{todo.title}</h3>
                    <time
                      dateTime={todo.deadline}
                      className="rounded-full bg-amber-50 px-3 py-1 text-sm font-medium text-amber-800"
                    >
                      Due {todo.deadline}
                    </time>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                    {todo.description}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  )
}
