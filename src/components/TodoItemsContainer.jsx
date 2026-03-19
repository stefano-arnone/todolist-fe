import { memo } from 'react'
import TodoItem from './TodoItem'

const TodoItemsContainer = memo(function TodoItemsContainer({
  col,
  todos,
  draggingId,
  isOver,
  onDragOver,
  onDragLeave,
  onDrop,
  onDragStart,
  onDragEnd,
  onDelete,
  onEdit,
}) {
  return (
    <div
      onDragOver={e => onDragOver(e, col.status)}
      onDragLeave={onDragLeave}
      onDrop={e => onDrop(e, col.status)}
      className={`flex-1 rounded-2xl shadow-sm border-t-4 ${col.accent} p-4 border transition-colors duration-150 ${
        isOver ? col.highlight : 'bg-white border-transparent'
      }`}
    >
      <h2 className="text-xs font-semibold tracking-widest text-gray-400 mb-4">
        {col.label}
      </h2>

      {isOver && (
        <div className="border-2 border-dashed border-gray-300 rounded-lg h-10 mb-2 opacity-50" />
      )}

      <ul className="space-y-2">
        {todos.map(todo => (
          <TodoItem
            key={todo.id}
            todo={todo}
            isDragging={draggingId === todo.id}
            onDragStart={onDragStart}
            onDragEnd={onDragEnd}
            onDelete={onDelete}
            onEdit={onEdit}
          />
        ))}
        {todos.length === 0 && !isOver && (
          <p className="text-gray-300 text-xs text-center py-4">Empty</p>
        )}
      </ul>
    </div>
  )
})

export default TodoItemsContainer
