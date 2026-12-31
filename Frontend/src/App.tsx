import { useEffect, useState, type FormEvent } from 'react'

type Todo = {
  id: number
  title: string
  description: string
  deadline: string
  completed: boolean
  completed_at: string | null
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
  const [completedTodos, setCompletedTodos] = useState<Todo[]>([])
  const [form, setForm] = useState<TodoForm>(emptyForm)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [completingId, setCompletingId] = useState<number | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [isHistoryOpen, setIsHistoryOpen] = useState(false)
  const [historyLoading, setHistoryLoading] = useState(false)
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
      setIsFormOpen(false)
    } catch (submitError) {
      setError(`Could not create todo: ${errorMessage(submitError)}`)
    } finally {
      setSubmitting(false)
    }
  }

  async function handleComplete(todoId: number) {
    setError('')
    setCompletingId(todoId)

    try {
      const response = await fetch(`${API_URL}/todos/${todoId}/complete`, { method: 'POST' })
      await checkResponse(response)
      const completedTodo = (await response.json()) as Todo
      setTodos((currentTodos) =>
        currentTodos.map((todo) => (todo.id === todoId ? completedTodo : todo)),
      )
      setCompletedTodos((currentTodos) => [
        completedTodo,
        ...currentTodos.filter((todo) => todo.id !== todoId),
      ])
    } catch (completeError) {
      setError(`Could not complete todo: ${errorMessage(completeError)}`)
    } finally {
      setCompletingId(null)
    }
  }

  async function toggleHistory() {
    if (isHistoryOpen) {
      setIsHistoryOpen(false)
      return
    }

    setError('')
    setHistoryLoading(true)
    try {
      const response = await fetch(`${API_URL}/todos/completed`)
      await checkResponse(response)
      setCompletedTodos((await response.json()) as Todo[])
      setIsHistoryOpen(true)
    } catch (historyError) {
      setError(`Could not load completed history: ${errorMessage(historyError)}`)
    } finally {
      setHistoryLoading(false)
    }
  }

  const activeTodos = todos.filter((todo) => !todo.completed)

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12 pb-28 text-slate-900">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-600">
            Stay on track
          </p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight">My todos</h1>
          <p className="mt-2 text-slate-600">Keep your tasks organized and track what you finish.</p>
        </header>

        {error && (
          <p role="alert" className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <section className="mt-8" aria-labelledby="todo-list-heading">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <h2 id="todo-list-heading" className="text-xl font-semibold">
                {isHistoryOpen ? 'Completed history' : 'Your tasks'}
              </h2>
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-medium text-indigo-700">
                {isHistoryOpen ? completedTodos.length : activeTodos.length}
              </span>
            </div>
            <button
              type="button"
              onClick={() => void toggleHistory()}
              disabled={historyLoading}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-60"
            >
              {historyLoading ? 'Loading...' : isHistoryOpen ? 'Back to tasks' : 'Completed tasks'}
            </button>
          </div>

          {loading ? (
            <p className="text-slate-600">Loading todos...</p>
          ) : (isHistoryOpen ? completedTodos : activeTodos).length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white px-5 py-8 text-center text-slate-600">
              {isHistoryOpen ? 'No completed tasks yet.' : 'No tasks yet. Use Add task to get started.'}
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full min-w-[640px] border-collapse text-left">
                <thead className="bg-slate-100 text-sm text-slate-600">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-semibold">Task</th>
                    <th scope="col" className="px-5 py-3 font-semibold">Details</th>
                    <th scope="col" className="px-5 py-3 font-semibold">Deadline</th>
                    {isHistoryOpen ? (
                      <th scope="col" className="px-5 py-3 font-semibold">Completed</th>
                    ) : (
                      <th scope="col" className="px-5 py-3 font-semibold">Action</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(isHistoryOpen ? completedTodos : activeTodos).map((todo) => (
                    <tr key={todo.id} className="align-top">
                      <th scope="row" className="px-5 py-4 font-semibold">{todo.title}</th>
                      <td className="whitespace-pre-wrap px-5 py-4 text-sm leading-6 text-slate-600">{todo.description}</td>
                      <td className="whitespace-nowrap px-5 py-4 text-sm text-slate-700">{todo.deadline}</td>
                      <td className="whitespace-nowrap px-5 py-4">
                        {isHistoryOpen ? (
                          <time dateTime={todo.completed_at ?? undefined} className="text-sm text-slate-600">
                            {todo.completed_at ? new Date(todo.completed_at).toLocaleString() : 'Completed'}
                          </time>
                        ) : (
                          <button
                            type="button"
                            onClick={() => void handleComplete(todo.id)}
                            disabled={completingId === todo.id}
                            className="rounded-lg bg-emerald-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {completingId === todo.id ? 'Saving...' : 'Complete'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      <button
        type="button"
        onClick={() => {
          setIsHistoryOpen(false)
          setIsFormOpen(true)
        }}
        className="fixed bottom-6 right-6 z-20 rounded-full bg-indigo-600 px-6 py-4 font-semibold text-white shadow-lg transition hover:bg-indigo-700 focus:outline-none focus:ring-4 focus:ring-indigo-200"
      >
        + Add task
      </button>

      {isFormOpen && (
        <div
          className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setIsFormOpen(false)
          }}
        >
          <form
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-todo-heading"
            onSubmit={handleSubmit}
            className="w-full max-w-lg space-y-4 rounded-2xl bg-white p-6 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <h2 id="add-todo-heading" className="text-lg font-semibold">Add a todo</h2>
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                aria-label="Close add task dialog"
                className="rounded-lg px-2 py-1 text-xl text-slate-500 hover:bg-slate-100"
              >
                ×
              </button>
            </div>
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
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="rounded-lg border border-slate-300 px-4 py-2.5 font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-indigo-600 px-4 py-2.5 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? 'Adding...' : 'Add todo'}
              </button>
            </div>
          </form>
        </div>
      )}
    </main>
  )
}
