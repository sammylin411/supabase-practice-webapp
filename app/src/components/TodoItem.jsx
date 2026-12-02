import { useRef, useState } from 'react'

export default function TodoItem({ todo, onToggle, onDelete, onEdit }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(todo.title)
  const finished = useRef(false)

  function startEditing() {
    setDraft(todo.title)
    finished.current = false
    setEditing(true)
  }

  function cancel() {
    finished.current = true
    setDraft(todo.title)
    setEditing(false)
  }

  async function save() {
    if (finished.current) return
    const title = draft.trim()

    if (!title || title === todo.title) {
      cancel()
      return
    }

    finished.current = true
    const ok = await onEdit(todo, title)
    if (!ok) {
      finished.current = false
      return
    }
    setEditing(false)
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter') {
      e.preventDefault()
      save()
    }
    if (e.key === 'Escape') {
      e.preventDefault()
      cancel()
    }
  }

  return (
    <li className="flex items-center gap-3 px-4 py-3">
      <input
        type="checkbox"
        checked={todo.done}
        onChange={() => onToggle(todo)}
        className="size-5 accent-indigo-600"
      />
      {editing ? (
        <input
          autoFocus
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={save}
          className="flex-1 rounded border border-indigo-400 px-2 py-1 focus:outline-none"
          aria-label={`Edit ${todo.title}`}
        />
      ) : (
        <span
          onDoubleClick={startEditing}
          title="Double-click to edit"
          className={`flex-1 cursor-text ${todo.done ? 'text-slate-400 line-through' : 'text-slate-800'}`}
        >
          {todo.title}
        </span>
      )}
      <button
        onClick={() => onDelete(todo)}
        className="text-sm text-slate-400 hover:text-red-600"
        aria-label={`Delete ${todo.title}`}
      >
        Delete
      </button>
    </li>
  )
}
