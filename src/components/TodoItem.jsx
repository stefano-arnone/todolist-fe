import { memo, useState } from 'react'

const TodoItem = memo(function TodoItem({ todo, isDragging, onDragStart, onDragEnd, onDelete, onEdit }) {
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState(todo.title)

  function startEdit() {
    setEditValue(todo.title)
    setIsEditing(true)
  }

  function saveEdit() {
    const trimmed = editValue.trim()
    if (trimmed && trimmed !== todo.title) onEdit(todo, trimmed)
    setIsEditing(false)
  }

  function cancelEdit() {
    setIsEditing(false)
    setEditValue(todo.title)
  }

  function onKeyDown(e) {
    if (e.key === 'Enter') saveEdit()
    if (e.key === 'Escape') cancelEdit()
  }

  return (
    <li
      draggable={!isEditing}
      onDragStart={e => onDragStart(e, todo)}
      onDragEnd={onDragEnd}
      className={`flex items-center gap-2 p-2 rounded-lg border border-gray-100 bg-white group transition-all duration-150 ${
        isDragging
          ? 'opacity-40 shadow-inner'
          : isEditing
            ? 'shadow-md'
            : 'hover:shadow-md cursor-grab active:cursor-grabbing'
      }`}
    >
      <span className={`text-gray-300 transition-colors select-none ${isEditing ? 'invisible' : 'group-hover:text-gray-400'}`}>
        ⠿
      </span>

      {isEditing ? (
        <input
          autoFocus
          value={editValue}
          onChange={e => setEditValue(e.target.value)}
          onBlur={saveEdit}
          onKeyDown={onKeyDown}
          className="flex-1 text-sm text-gray-700 bg-transparent focus:outline-none"
        />
      ) : (
        <span
          draggable={false}
          onClick={startEdit}
          className="flex-1 text-sm text-gray-700 truncate"
        >
          {todo.title}
        </span>
      )}

      <button
        onClick={() => onDelete(todo.id)}
        className="text-gray-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100 text-lg leading-none cursor-pointer"
        aria-label="Delete"
      >
        &times;
      </button>
    </li>
  )
})

export default TodoItem
