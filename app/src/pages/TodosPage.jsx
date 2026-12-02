import { useEffect, useState } from 'react'
import Header from '../components/Header.jsx'
import TodoItem from '../components/TodoItem.jsx'
import { useUser } from '../lib/auth.jsx'
import { listTodos, addTodo, updateTodo, deleteTodo } from '../lib/todos.js'

const LOAD_ERROR = "Couldn't load your to-dos. Check your internet connection and try again."
const SAVE_ERROR = "Couldn't save that. Check your internet connection and try again."

export default function TodosPage() {
  const user = useUser()
  const [todos, setTodos] = useState([])
  const [newTitle, setNewTitle] = useState('')
  const [error, setError] = useState('')

  // Load this person's list. The page is rebuilt from scratch when a
  // different person signs in, so nobody sees the last person's todos.
  const userId = user?.id

  useEffect(() => {
    if (!userId) return
    let cancelled = false

    listTodos()
      .then((rows) => {
        if (!cancelled) setTodos(rows)
      })
      .catch(() => {
        if (!cancelled) setError(LOAD_ERROR)
      })

    return () => {
      cancelled = true
    }
  }, [userId])

  async function handleAdd(e) {
    e.preventDefault()
    const title = newTitle.trim()
    if (!title) return
    try {
      setError('')
      const todo = await addTodo(title)
      setTodos((current) => [...current, todo])
      setNewTitle('')
    } catch {
      setError(SAVE_ERROR)
    }
  }

  async function handleToggle(todo) {
    try {
      setError('')
      const updated = await updateTodo(todo.id, { done: !todo.done })
      setTodos((current) => current.map((t) => (t.id === todo.id ? updated : t)))
    } catch {
      setError(SAVE_ERROR)
    }
  }

  async function handleDelete(todo) {
    try {
      setError('')
      await deleteTodo(todo.id)
      setTodos((current) => current.filter((t) => t.id !== todo.id))
    } catch {
      setError(SAVE_ERROR)
    }
  }

  async function handleEdit(todo, title) {
    try {
      setError('')
      const updated = await updateTodo(todo.id, { title })
      setTodos((current) => current.map((t) => (t.id === todo.id ? updated : t)))
      return true
    } catch {
      setError(SAVE_ERROR)
      return false
    }
  }

  const left = todos.filter((t) => !t.done).length

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8">
      <div className="mx-auto max-w-md">
        <Header />

        <h1 className="mb-6 text-3xl font-bold text-slate-900">My Todos</h1>

        <form onSubmit={handleAdd} className="mb-4 flex gap-2">
          <input
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="What needs doing?"
            className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2 focus:border-indigo-500 focus:outline-none"
          />
          <button className="rounded-lg bg-emerald-600 px-4 py-2 font-medium text-white hover:bg-emerald-700">
            Add
          </button>
        </form>

        {error && <p className="mb-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

        {todos.length === 0 ? (
          <p className="rounded-lg bg-white px-4 py-8 text-center text-slate-500">
            Nothing to do yet. Add your first todo above.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100 rounded-lg bg-white shadow-sm">
            {todos.map((todo) => (
              <TodoItem key={todo.id} todo={todo} onToggle={handleToggle} onDelete={handleDelete} onEdit={handleEdit} />
            ))}
          </ul>
        )}

        {todos.length > 0 && (
          <p className="mt-3 text-sm text-slate-500">
            {left} {left === 1 ? 'thing' : 'things'} left to do
          </p>
        )}
      </div>
    </main>
  )
}
