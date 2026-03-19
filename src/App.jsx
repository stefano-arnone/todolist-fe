import { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import TodoItemsContainer from './components/TodoItemsContainer'

const API_URL = 'http://localhost:5000/api/todos'

const STATUS = {
  Todo: 0,
  InProgress: 1,
  Completed: 2,
}

const COLUMNS = [
  { label: 'TODO', status: STATUS.Todo, accent: 'border-t-slate-400', highlight: 'bg-slate-50 border-slate-300' },
  { label: 'IN PROGRESS', status: STATUS.InProgress, accent: 'border-t-blue-400', highlight: 'bg-blue-50 border-blue-300' },
  { label: 'DONE', status: STATUS.Completed, accent: 'border-t-green-400', highlight: 'bg-green-50 border-green-300' },
]

function App() {
  const [todos, setTodos] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [draggingId, setDraggingId] = useState(null)
  const [overStatus, setOverStatus] = useState(null)

  const draggingTodoRef = useRef(null)

  useEffect(() => {
    fetchTodos()
  }, [])

  async function fetchTodos() {
    try {
      const res = await fetch(API_URL)
      if (!res.ok) throw new Error('Failed to fetch todos')
      setTodos(await res.json())
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  async function addTodo(e) {
    e.preventDefault()
    const title = input.trim()
    if (!title) return
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, status: STATUS.Todo }),
      })
      if (!res.ok) throw new Error('Failed to add todo')
      const created = await res.json()
      setTodos(prev => [...prev, created])
      setInput('')
    } catch (e) {
      setError(e.message)
    }
  }

  const updateStatus = useCallback(async (todo, status) => {
    if (todo.status === status) return
    try {
      const res = await fetch(`${API_URL}/${todo.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...todo, status }),
      })
      if (!res.ok) throw new Error('Failed to update todo')
      const updated = await res.json()
      setTodos(prev => prev.map(t => (t.id === updated.id ? updated : t)))
    } catch (e) {
      setError(e.message)
    }
  }, [])

  const editTodo = useCallback(async (todo, title) => {
    try {
      const res = await fetch(`${API_URL}/${todo.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...todo, title }),
      })
      if (!res.ok) throw new Error('Failed to update todo')
      const updated = await res.json()
      setTodos(prev => prev.map(t => (t.id === updated.id ? updated : t)))
    } catch (e) {
      setError(e.message)
    }
  }, [])

  const deleteTodo = useCallback(async (id) => {
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error('Failed to delete todo')
      setTodos(prev => prev.filter(t => t.id !== id))
    } catch (e) {
      setError(e.message)
    }
  }, [])

  const onDragStart = useCallback((e, todo) => {
    draggingTodoRef.current = todo
    setDraggingId(todo.id)
    e.dataTransfer.effectAllowed = 'move'
  }, [])

  const onDragEnd = useCallback(() => {
    draggingTodoRef.current = null
    setDraggingId(null)
    setOverStatus(null)
  }, [])

  const onDragOver = useCallback((e, status) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    setOverStatus(status)
  }, [])

  const onDragLeave = useCallback((e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) {
      setOverStatus(null)
    }
  }, [])

  const onDrop = useCallback((e, status) => {
    e.preventDefault()
    if (draggingTodoRef.current) updateStatus(draggingTodoRef.current, status)
    draggingTodoRef.current = null
    setDraggingId(null)
    setOverStatus(null)
  }, [updateStatus])

  const todosByStatus = useMemo(() => ({
    [STATUS.Todo]: todos.filter(t => t.status === STATUS.Todo),
    [STATUS.InProgress]: todos.filter(t => t.status === STATUS.InProgress),
    [STATUS.Completed]: todos.filter(t => t.status === STATUS.Completed),
  }), [todos])

  const draggingStatus = draggingTodoRef.current?.status

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Todo List</h1>

        <form onSubmit={addTodo} className="flex gap-2 mb-8">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Add a new task..."
            className="flex-1 border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
          />
          <button
            type="submit"
            className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
          >
            Add
          </button>
        </form>

        {error && <p className="text-red-500 text-sm mb-6">{error}</p>}

        {loading ? (
          <p className="text-gray-400 text-sm">Loading...</p>
        ) : (
          <div className="flex gap-4">
            {COLUMNS.map(col => (
              <TodoItemsContainer
                key={col.status}
                col={col}
                todos={todosByStatus[col.status]}
                draggingId={draggingId}
                isOver={overStatus === col.status && draggingStatus !== col.status}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                onDrop={onDrop}
                onDragStart={onDragStart}
                onDragEnd={onDragEnd}
                onDelete={deleteTodo}
                onEdit={editTodo}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default App
