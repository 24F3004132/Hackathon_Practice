import { useEffect, useState, type FormEvent } from 'react'

type Todo = {
  id: number
  title: string
  description: string
  deadline: string
  created_at: string
  completed: boolean
  completed_at: string | null
}

type TodoForm = {
  title: string
  description: string
  deadline: string
}

type FilterOption = 'all' | 'incomplete' | 'completed'

type Toast = {
  id: number
  message: string
  variant: 'success' | 'error'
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

function formatDateTime(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString()
}

export default function App() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [form, setForm] = useState<TodoForm>(emptyForm)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editForm, setEditForm] = useState<TodoForm>(emptyForm)
  const [filter, setFilter] = useState<FilterOption>('all')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [savingId, setSavingId] = useState<number | null>(null)
  const [completingId, setCompletingId] = useState<number | null>(null)
  const [closingId, setClosingId] = useState<number | null>(null)
  const [toast, setToast] = useState<Toast | null>(null)

  function showToast(message: string, variant: 'success' | 'error' = 'success') {
    setToast({ id: Date.now(), message, variant })
  }

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => {
      setToast((current) => (current?.id === toast.id ? null : current))
    }, 3500)
    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    async function loadTodos() {
      try {
        const response = await fetch(`${API_URL}/todos`)
        await checkResponse(response)
        setTodos((await response.json()) as Todo[])
      } catch (loadError) {
        showToast(`Could not load todos: ${errorMessage(loadError)}`, 'error')
      } finally {
        setLoading(false)
      }
    }

    void loadTodos()
  }, [])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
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
      showToast(`Task "${createdTodo.title}" created successfully!`)
    } catch (submitError) {
      showToast(`Could not create todo: ${errorMessage(submitError)}`, 'error')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleComplete(todoId: number) {
    setCompletingId(todoId)

    try {
      const response = await fetch(`${API_URL}/todos/${todoId}/complete`, { method: 'POST' })
      await checkResponse(response)
      const completedTodo = (await response.json()) as Todo
      setTodos((currentTodos) =>
        currentTodos.map((todo) => (todo.id === todoId ? completedTodo : todo)),
      )
      showToast(`Task "${completedTodo.title}" marked as complete!`)
    } catch (completeError) {
      showToast(`Could not complete todo: ${errorMessage(completeError)}`, 'error')
    } finally {
      setCompletingId(null)
    }
  }

  function startEditing(todo: Todo) {
    if (todo.completed) return

    setEditingId(todo.id)
    setEditForm({
      title: todo.title,
      description: todo.description,
      deadline: todo.deadline,
    })
  }

  async function handleUpdate(event: FormEvent<HTMLFormElement>, todoId: number) {
    event.preventDefault()
    setSavingId(todoId)

    try {
      const response = await fetch(`${API_URL}/todos/${todoId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editForm),
      })
      await checkResponse(response)
      const updatedTodo = (await response.json()) as Todo
      setTodos((currentTodos) =>
        currentTodos.map((todo) => (todo.id === todoId ? updatedTodo : todo)),
      )
      setEditingId(null)
      setEditForm(emptyForm)
      showToast(`Task "${updatedTodo.title}" updated successfully!`)
    } catch (updateError) {
      showToast(`Could not update todo: ${errorMessage(updateError)}`, 'error')
    } finally {
      setSavingId(null)
    }
  }

  function cancelEditing() {
    setEditingId(null)
    setEditForm(emptyForm)
  }

  async function handleClose(todoId: number) {
    if (!window.confirm('Delete this task? This action cannot be undone.')) return

    setClosingId(todoId)

    try {
      const response = await fetch(`${API_URL}/todos/${todoId}`, { method: 'DELETE' })
      await checkResponse(response)
      setTodos((currentTodos) => currentTodos.filter((todo) => todo.id !== todoId))
      showToast('Task closed.')
    } catch (closeError) {
      showToast(`Could not close todo: ${errorMessage(closeError)}`, 'error')
    } finally {
      setClosingId(null)
    }
  }

  const incompleteCount = todos.filter((todo) => !todo.completed).length
  const completedCount = todos.filter((todo) => todo.completed).length

  const filteredTodos = todos.filter((todo) => {
    if (filter === 'incomplete') return !todo.completed
    if (filter === 'completed') return todo.completed
    return true
  })

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-10 text-slate-900">
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed right-5 top-5 z-50 flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg transition ${
            toast.variant === 'success'
              ? 'border-emerald-200 bg-emerald-600 text-white'
              : 'border-red-200 bg-red-600 text-white'
          }`}
        >
          <span>{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Close notification"
            className="rounded-md px-1.5 py-0.5 text-base leading-none text-white/90 hover:bg-white/20 hover:text-white"
          >
            ×
          </button>
        </div>
      )}

      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-6 py-5 shadow-sm">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-600">
              Task Workspace
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">My Todos</h1>
            <p className="mt-1 text-sm text-slate-600">
              Create tasks directly in the table header and filter complete or incomplete tasks below.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <span className="rounded-full bg-slate-100 px-3 py-1.5 text-slate-700">
              Total: {todos.length}
            </span>
            <span className="rounded-full bg-amber-50 px-3 py-1.5 text-amber-700">
              Incomplete: {incompleteCount}
            </span>
            <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-emerald-700">
              Completed: {completedCount}
            </span>
          </div>
        </header>

        <section
          aria-labelledby="todo-table-heading"
          className="rounded-2xl border border-slate-200 bg-white shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
            <h2 id="todo-table-heading" className="text-lg font-semibold text-slate-900">
              Tasks ({filteredTodos.length})
            </h2>

            <fieldset className="flex flex-wrap items-center gap-2">
              <legend className="sr-only">Filter tasks by status</legend>
              {(
                [
                  { value: 'all', label: 'All' },
                  { value: 'incomplete', label: 'Incomplete' },
                  { value: 'completed', label: 'Completed' },
                ] as const
              ).map((option) => (
                <label
                  key={option.value}
                  className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-medium transition ${
                    filter === option.value
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                      : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="task-filter"
                    value={option.value}
                    checked={filter === option.value}
                    onChange={() => setFilter(option.value)}
                    className="h-4 w-4 accent-indigo-600"
                  />
                  <span>{option.label}</span>
                </label>
              ))}
            </fieldset>
          </div>

          <form id="create-todo-form" onSubmit={handleSubmit} className="hidden" />

          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
                  <th scope="col" className="px-4 py-3">
                    Title
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Description
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Deadline
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Created
                  </th>
                  <th scope="col" className="px-4 py-3 text-right">
                    Actions
                  </th>
                </tr>

                <tr className="border-b border-slate-200 bg-indigo-50/40 align-middle">
                  <th scope="col" className="p-3 font-normal">
                    <input
                      form="create-todo-form"
                      required
                      minLength={1}
                      aria-label="Task title"
                      value={form.title}
                      onChange={(event) => setForm({ ...form, title: event.target.value })}
                      placeholder="New task title..."
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                  </th>
                  <th scope="col" className="p-3 font-normal">
                    <input
                      form="create-todo-form"
                      required
                      aria-label="Task description"
                      value={form.description}
                      onChange={(event) => setForm({ ...form, description: event.target.value })}
                      placeholder="Add description..."
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                  </th>
                  <th scope="col" className="p-3 font-normal">
                    <input
                      form="create-todo-form"
                      required
                      type="date"
                      aria-label="Task deadline"
                      value={form.deadline}
                      onChange={(event) => setForm({ ...form, deadline: event.target.value })}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                    />
                  </th>
                  <th scope="col" className="p-3 text-xs font-normal text-slate-500">
                    Auto-stamped
                  </th>
                  <th scope="col" className="p-3 text-right font-normal">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        form="create-todo-form"
                        type="submit"
                        disabled={submitting}
                        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {submitting ? 'Adding...' : 'Add'}
                      </button>
                      {(form.title || form.description || form.deadline) && (
                        <button
                          type="button"
                          onClick={() => setForm(emptyForm)}
                          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-10 text-center text-sm text-slate-500">
                      Loading tasks...
                    </td>
                  </tr>
                ) : filteredTodos.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-6 py-10 text-center text-sm text-slate-500">
                      {todos.length === 0
                        ? 'No tasks yet. Use the table header above to create one.'
                        : `No ${filter} tasks found.`}
                    </td>
                  </tr>
                ) : (
                  filteredTodos.map((todo) => (
                    <tr
                      key={todo.id}
                      className={`align-top transition hover:bg-slate-50/80 ${
                        todo.completed ? 'bg-emerald-50/30' : ''
                      }`}
                    >
                      <th
                        scope="row"
                        className={`px-4 py-4 font-semibold ${
                          todo.completed ? 'text-slate-500 line-through' : 'text-slate-900'
                        }`}
                      >
                        {editingId === todo.id ? (
                          <input
                            form={`edit-todo-${todo.id}`}
                            required
                            minLength={1}
                            aria-label={`Edit title for ${todo.title}`}
                            value={editForm.title}
                            onChange={(event) =>
                              setEditForm({ ...editForm, title: event.target.value })
                            }
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-normal text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                          />
                        ) : (
                          todo.title
                        )}
                      </th>
                      <td className="whitespace-pre-wrap px-4 py-4 text-sm leading-6 text-slate-600">
                        {editingId === todo.id ? (
                          <textarea
                            form={`edit-todo-${todo.id}`}
                            required
                            aria-label={`Edit description for ${todo.title}`}
                            value={editForm.description}
                            onChange={(event) =>
                              setEditForm({ ...editForm, description: event.target.value })
                            }
                            rows={2}
                            className="w-full min-w-48 resize-y rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                          />
                        ) : (
                          todo.description
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-700">
                        {editingId === todo.id ? (
                          <input
                            form={`edit-todo-${todo.id}`}
                            required
                            type="date"
                            aria-label={`Edit deadline for ${todo.title}`}
                            value={editForm.deadline}
                            onChange={(event) =>
                              setEditForm({ ...editForm, deadline: event.target.value })
                            }
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                          />
                        ) : (
                          todo.deadline
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-600">
                        <div>
                          <time dateTime={todo.created_at}>{formatDateTime(todo.created_at)}</time>
                        </div>
                        {todo.completed && todo.completed_at && (
                          <div className="mt-1 text-emerald-700">
                            Completed:{' '}
                            <time dateTime={todo.completed_at}>
                              {formatDateTime(todo.completed_at)}
                            </time>
                          </div>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-4 text-right">
                        {editingId === todo.id && (
                          <form
                            id={`edit-todo-${todo.id}`}
                            onSubmit={(event) => void handleUpdate(event, todo.id)}
                            className="hidden"
                          />
                        )}
                        <div className="flex items-center justify-end gap-2">
                          {editingId === todo.id ? (
                            <>
                              <button
                                form={`edit-todo-${todo.id}`}
                                type="submit"
                                disabled={savingId === todo.id}
                                className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                              >
                                {savingId === todo.id ? 'Saving...' : 'Save'}
                              </button>
                              <button
                                type="button"
                                onClick={cancelEditing}
                                disabled={savingId === todo.id}
                                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-60"
                              >
                                Cancel
                              </button>
                            </>
                          ) : (
                            <>
                              {todo.completed ? (
                                <span className="rounded-lg bg-emerald-100 px-3 py-1.5 text-xs font-semibold text-emerald-800">
                                  Completed
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => void handleComplete(todo.id)}
                                  disabled={completingId === todo.id || closingId === todo.id}
                                  className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                  {completingId === todo.id ? 'Saving...' : 'Complete'}
                                </button>
                              )}
                              {!todo.completed && (
                                <button
                                  type="button"
                                  onClick={() => startEditing(todo)}
                                  disabled={closingId === todo.id || completingId === todo.id}
                                  aria-label={`Edit ${todo.title}`}
                                  className="rounded-lg border border-indigo-200 bg-white px-3 py-1.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                  Edit
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => void handleClose(todo.id)}
                                disabled={closingId === todo.id || completingId === todo.id}
                                aria-label={`Delete ${todo.title}`}
                                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-semibold text-slate-700 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-60"
                              >
                                {closingId === todo.id ? 'Deleting...' : 'Delete'}
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  )
}
