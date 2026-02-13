import { useEffect, useMemo, useRef, useState } from 'react'
import type { FormEvent, KeyboardEvent, PointerEvent } from 'react'
import './App.css'
import type { TodoId, TodoItem } from './types'

const STORAGE_KEY = 'todo-app-items'
const SWIPE_THRESHOLD = 64

const getNow = (): number => new Date().getTime()

const todayLocalDate = (): string => {
  const now = new Date()
  const offsetMs = now.getTimezoneOffset() * 60 * 1000
  return new Date(now.getTime() - offsetMs).toISOString().slice(0, 10)
}

const isDateString = (value: unknown): value is string =>
  typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)

const normalizeDate = (value: unknown): string =>
  isDateString(value) ? value : todayLocalDate()

const parseStoredTodo = (item: unknown): TodoItem | null => {
  if (!item || typeof item !== 'object') return null
  const obj = item as Record<string, unknown>

  if (
    typeof obj.id === 'string' &&
    typeof obj.title === 'string' &&
    typeof obj.completed === 'boolean'
  ) {
    const createdAt = typeof obj.createdAt === 'number' ? obj.createdAt : getNow()
    const updatedAt = typeof obj.updatedAt === 'number' ? obj.updatedAt : createdAt

    return {
      id: obj.id,
      title: obj.title.trim(),
      completed: obj.completed,
      createdAt,
      updatedAt,
      dueDate: normalizeDate(obj.dueDate),
    }
  }

  if (
    typeof obj.id === 'string' &&
    typeof obj.text === 'string' &&
    typeof obj.completed === 'boolean'
  ) {
    const now = getNow()
    return {
      id: obj.id,
      title: obj.text.trim(),
      completed: obj.completed,
      createdAt: now,
      updatedAt: now,
      dueDate: todayLocalDate(),
    }
  }

  return null
}

const loadTodos = (): TodoItem[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []

    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []

    return parsed
      .map(parseStoredTodo)
      .filter((item): item is TodoItem => !!item && item.title.length > 0)
  } catch {
    return []
  }
}

function App() {
  const [todos, setTodos] = useState<TodoItem[]>(loadTodos)
  const [titleInput, setTitleInput] = useState('')
  const [dueDateInput, setDueDateInput] = useState(todayLocalDate)
  const [searchInput, setSearchInput] = useState('')

  const [editingId, setEditingId] = useState<TodoId | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editDueDate, setEditDueDate] = useState(todayLocalDate)

  const [swipeState, setSwipeState] = useState<Record<TodoId, 'left' | 'right'>>({})
  const [showCelebration, setShowCelebration] = useState(false)
  const [celebrationBurst, setCelebrationBurst] = useState(0)

  const swipeStartXRef = useRef<Record<TodoId, number>>({})
  const celebrationTimerRef = useRef<number | null>(null)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
  }, [todos])

  useEffect(() => {
    return () => {
      if (celebrationTimerRef.current !== null) {
        window.clearTimeout(celebrationTimerRef.current)
      }
    }
  }, [])

  const today = useMemo(() => todayLocalDate(), [])
  const todayLabel = useMemo(
    () =>
      new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
      }),
    [],
  )

  const filteredTodos = useMemo(() => {
    const query = searchInput.trim().toLowerCase()
    if (!query) return todos
    return todos.filter((todo) => todo.title.toLowerCase().includes(query))
  }, [todos, searchInput])

  const incompleteTodos = useMemo(
    () =>
      [...filteredTodos]
        .filter((todo) => !todo.completed)
        .sort(
          (a, b) =>
            a.dueDate.localeCompare(b.dueDate) || a.createdAt - b.createdAt,
        ),
    [filteredTodos],
  )

  const completedTodos = useMemo(
    () =>
      [...filteredTodos]
        .filter((todo) => todo.completed)
        .sort((a, b) => b.updatedAt - a.updatedAt),
    [filteredTodos],
  )

  const activeTotal = todos.filter((todo) => !todo.completed).length
  const completedTotal = todos.filter((todo) => todo.completed).length
  const completionRate =
    todos.length === 0 ? 0 : Math.round((completedTotal / todos.length) * 100)

  const closeSwipe = (id: TodoId) => {
    setSwipeState((current) => {
      if (!current[id]) return current
      const next = { ...current }
      delete next[id]
      return next
    })
  }

  const closeAllSwipes = () => setSwipeState({})

  const triggerCelebration = () => {
    setShowCelebration(true)
    setCelebrationBurst((value) => value + 1)

    if (celebrationTimerRef.current !== null) {
      window.clearTimeout(celebrationTimerRef.current)
    }

    celebrationTimerRef.current = window.setTimeout(() => {
      setShowCelebration(false)
    }, 1800)
  }

  const addTodo = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const title = titleInput.trim()
    if (!title || !isDateString(dueDateInput)) return

    const now = getNow()
    const newTodo: TodoItem = {
      id: crypto.randomUUID(),
      title,
      completed: false,
      createdAt: now,
      updatedAt: now,
      dueDate: dueDateInput,
    }

    setTodos((current) => [...current, newTodo])
    setTitleInput('')
    setDueDateInput(todayLocalDate())
    closeAllSwipes()
  }

  const markComplete = (id: TodoId) => {
    const now = getNow()
    const target = todos.find((todo) => todo.id === id)

    setTodos((current) =>
      current.map((todo) =>
        todo.id === id ? { ...todo, completed: true, updatedAt: now } : todo,
      ),
    )

    closeSwipe(id)
    if (editingId === id) setEditingId(null)

    if (target && !target.completed) {
      triggerCelebration()
    }
  }

  const reopenTodo = (id: TodoId) => {
    const now = getNow()
    setTodos((current) =>
      current.map((todo) =>
        todo.id === id ? { ...todo, completed: false, updatedAt: now } : todo,
      ),
    )
  }

  const deleteTodo = (id: TodoId) => {
    setTodos((current) => current.filter((todo) => todo.id !== id))
    closeSwipe(id)
    if (editingId === id) setEditingId(null)
  }

  const startEdit = (todo: TodoItem) => {
    setEditingId(todo.id)
    setEditTitle(todo.title)
    setEditDueDate(todo.dueDate)
    closeSwipe(todo.id)
  }

  const cancelEdit = () => {
    setEditingId(null)
    setEditTitle('')
    setEditDueDate(todayLocalDate())
  }

  const saveEdit = (id: TodoId) => {
    const title = editTitle.trim()
    if (!title || !isDateString(editDueDate)) return

    const now = getNow()
    setTodos((current) =>
      current.map((todo) =>
        todo.id === id
          ? { ...todo, title, dueDate: editDueDate, updatedAt: now }
          : todo,
      ),
    )
    cancelEdit()
  }

  const onEditKeyDown = (event: KeyboardEvent<HTMLInputElement>, id: TodoId) => {
    if (event.key === 'Enter') {
      event.preventDefault()
      saveEdit(id)
    }
    if (event.key === 'Escape') {
      event.preventDefault()
      cancelEdit()
    }
  }

  const clearCompleted = () => {
    setTodos((current) => current.filter((todo) => !todo.completed))
  }

  const isOverdue = (todo: TodoItem): boolean =>
    !todo.completed && todo.dueDate < today

  const onCardPointerDown = (id: TodoId, event: PointerEvent<HTMLElement>) => {
    swipeStartXRef.current[id] = event.clientX
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const onCardPointerUp = (id: TodoId, event: PointerEvent<HTMLElement>) => {
    const startX = swipeStartXRef.current[id]
    if (typeof startX !== 'number') return

    const deltaX = event.clientX - startX
    delete swipeStartXRef.current[id]

    if (deltaX <= -SWIPE_THRESHOLD) {
      setSwipeState((current) => ({ ...current, [id]: 'left' }))
      return
    }

    if (deltaX >= SWIPE_THRESHOLD) {
      setSwipeState((current) => ({ ...current, [id]: 'right' }))
      return
    }

    closeSwipe(id)
  }

  const onCardPointerCancel = (id: TodoId) => {
    delete swipeStartXRef.current[id]
  }

  return (
    <div className="dashboard-shell">
      {showCelebration && (
        <div className="celebration" key={celebrationBurst}>
          <p>congratulation!</p>
          <div className="cracker" aria-hidden="true">
            {Array.from({ length: 14 }).map((_, index) => (
              <span key={index} className="cracker-piece" />
            ))}
          </div>
        </div>
      )}

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">T</div>
          <div>
            <p className="brand-title">TaskMaster</p>
            <p className="brand-subtitle">Personal board</p>
          </div>
        </div>

        <nav className="menu">
          <button type="button" className="menu-item menu-item-active">
            Today
            <span>{activeTotal}</span>
          </button>
          <button type="button" className="menu-item">
            Completed
            <span>{completedTotal}</span>
          </button>
          <button type="button" className="menu-item">
            All Tasks
            <span>{todos.length}</span>
          </button>
        </nav>
      </aside>

      <main className="content">
        <header className="topbar">
          <input
            className="search"
            type="text"
            placeholder="Search tasks"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
          />
          <div className="topbar-date">{todayLabel}</div>
        </header>

        <section className="panel">
          <div className="page-title-row">
            <div>
              <h1>Today</h1>
              <p>Due-date first, swipe to act fast.</p>
            </div>
            <div className="kpi">{activeTotal} active</div>
          </div>

          <form className="todo-form" onSubmit={addTodo}>
            <input
              type="text"
              placeholder="Add a task"
              value={titleInput}
              onChange={(event) => setTitleInput(event.target.value)}
              required
            />
            <input
              type="date"
              value={dueDateInput}
              onChange={(event) => setDueDateInput(event.target.value)}
              required
            />
            <button type="submit">Add Task</button>
          </form>
        </section>

        <section className="panel">
          <div className="section-header">
            <h2>Incomplete</h2>
            <span className="section-meta">Sorted by due date</span>
          </div>
          <ul className="todo-list">
            {incompleteTodos.map((todo) => {
              const editing = editingId === todo.id
              const swipe = swipeState[todo.id]

              return (
                <li key={todo.id} className="swipe-card">
                  {!editing && (
                    <>
                      <div className="swipe-actions swipe-actions-left" aria-hidden="true">
                        <button
                          type="button"
                          className="complete-button"
                          onClick={() => markComplete(todo.id)}
                        >
                          Complete
                        </button>
                      </div>
                      <div className="swipe-actions swipe-actions-right" aria-hidden="true">
                        <button
                          type="button"
                          className="ghost-button"
                          onClick={() => startEdit(todo)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className="delete-button"
                          onClick={() => deleteTodo(todo.id)}
                        >
                          Delete
                        </button>
                      </div>
                    </>
                  )}

                  <article
                    className={`todo-card ${swipe === 'left' ? 'swipe-left' : ''} ${swipe === 'right' ? 'swipe-right' : ''}`}
                    onPointerDown={(event) => onCardPointerDown(todo.id, event)}
                    onPointerUp={(event) => onCardPointerUp(todo.id, event)}
                    onPointerCancel={() => onCardPointerCancel(todo.id)}
                  >
                    {editing ? (
                      <div className="edit-fields">
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(event) => setEditTitle(event.target.value)}
                          onKeyDown={(event) => onEditKeyDown(event, todo.id)}
                          autoFocus
                        />
                        <input
                          type="date"
                          value={editDueDate}
                          onChange={(event) => setEditDueDate(event.target.value)}
                          onKeyDown={(event) => onEditKeyDown(event, todo.id)}
                        />
                        <div className="todo-actions">
                          <button
                            type="button"
                            className="ghost-button"
                            onClick={() => saveEdit(todo.id)}
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            className="ghost-button"
                            onClick={cancelEdit}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div>
                          <p className="todo-title">{todo.title}</p>
                          <p className="todo-meta">
                            Due {todo.dueDate}
                            {isOverdue(todo) && (
                              <span className="overdue-badge">Overdue</span>
                            )}
                          </p>
                        </div>
                        <span className="swipe-hint">Swipe left or right</span>
                      </>
                    )}
                  </article>
                </li>
              )
            })}
            {incompleteTodos.length === 0 && <li className="empty-text">No active tasks.</li>}
          </ul>
        </section>

        <section className="panel">
          <div className="section-header">
            <h2>Completed</h2>
            {completedTodos.length > 0 && (
              <button type="button" className="ghost-button" onClick={clearCompleted}>
                Clear completed
              </button>
            )}
          </div>

          <ul className="todo-list">
            {completedTodos.map((todo) => (
              <li key={todo.id} className="todo-card done-card">
                <div>
                  <p className="todo-title completed-text">{todo.title}</p>
                  <p className="todo-meta">Due {todo.dueDate}</p>
                </div>
                <div className="todo-actions">
                  <button
                    type="button"
                    className="ghost-button"
                    onClick={() => reopenTodo(todo.id)}
                  >
                    Undo
                  </button>
                  <button
                    type="button"
                    className="delete-button"
                    onClick={() => deleteTodo(todo.id)}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
            {completedTodos.length === 0 && (
              <li className="empty-text">No completed tasks.</li>
            )}
          </ul>
        </section>

        <section className="panel progress-panel">
          <div>
            <h2>Progress</h2>
            <p className="progress-text">
              {completedTotal}/{todos.length} tasks completed ({completionRate}%)
            </p>
          </div>
          <div className="progress-track" aria-label="Completion rate">
            <div
              className="progress-bar"
              style={{ width: `${completionRate}%` }}
            />
          </div>
        </section>
      </main>
    </div>
  )
}

export default App
