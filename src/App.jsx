import { useEffect, useMemo, useState } from 'react'
import './App.css'

const filters = ['All tasks', 'In progress', 'To do', 'Done']
const blankTask = { title: '', description: '', status: 'To do', priority: 'Medium', dueDate: '' }

async function request(path, options = {}) {
  const response = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    const message = payload.message || (response.status === 502
      ? 'Cannot reach the API. Start the server and check your MongoDB settings.'
      : 'The request could not be completed.')
    throw new Error(message)
  }
  return payload
}

function App() {
  const [tasks, setTasks] = useState([])
  const [activeFilter, setActiveFilter] = useState('All tasks')
  const [search, setSearch] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [dialogTask, setDialogTask] = useState(null)
  const [dialogError, setDialogError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  async function loadTasks() {
    setIsLoading(true)
    setError('')
    try {
      setTasks(await request('/api/tasks'))
    } catch (loadError) {
      setError(loadError.message)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    let isCurrent = true
    request('/api/tasks')
      .then((loadedTasks) => {
        if (isCurrent) setTasks(loadedTasks)
      })
      .catch((loadError) => {
        if (isCurrent) setError(loadError.message)
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false)
      })
    return () => {
      isCurrent = false
    }
  }, [])

  const counts = useMemo(() => ({
    total: tasks.length,
    progress: tasks.filter((task) => task.status === 'In progress').length,
    todo: tasks.filter((task) => task.status === 'To do').length,
    done: tasks.filter((task) => task.status === 'Done').length,
  }), [tasks])

  const visibleTasks = useMemo(() => {
    const query = search.trim().toLowerCase()
    return tasks.filter((task) => {
      const matchesFilter = activeFilter === 'All tasks' || task.status === activeFilter
      const matchesSearch = !query || `${task.title} ${task.description}`.toLowerCase().includes(query)
      return matchesFilter && matchesSearch
    })
  }, [tasks, activeFilter, search])

  async function saveTask(values) {
    setIsSaving(true)
    setDialogError('')
    try {
      const saved = dialogTask?._id
        ? await request(`/api/tasks/${dialogTask._id}`, { method: 'PATCH', body: JSON.stringify(values) })
        : await request('/api/tasks', { method: 'POST', body: JSON.stringify(values) })
      setTasks((current) => dialogTask?._id
        ? current.map((task) => task._id === saved._id ? saved : task)
        : [saved, ...current])
      setDialogTask(null)
    } catch (saveError) {
      setDialogError(saveError.message)
    } finally {
      setIsSaving(false)
    }
  }

  async function updateStatus(task, status) {
    setError('')
    try {
      const updated = await request(`/api/tasks/${task._id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      })
      setTasks((current) => current.map((item) => item._id === updated._id ? updated : item))
    } catch (updateError) {
      setError(updateError.message)
    }
  }

  async function deleteTask(task) {
    if (!window.confirm(`Delete "${task.title}"? This cannot be undone.`)) return
    setError('')
    try {
      await request(`/api/tasks/${task._id}`, { method: 'DELETE' })
      setTasks((current) => current.filter((item) => item._id !== task._id))
    } catch (deleteError) {
      setError(deleteError.message)
    }
  }

  function openTaskDialog(task) {
    setDialogError('')
    setDialogTask(task)
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" aria-label="Taskline home">
          <span className="brand-mark">t</span>
          <span>taskline</span>
        </a>
        <div className="sidebar-label">WORKSPACE</div>
        <button className="nav-item nav-item-active" type="button" aria-current="page">
          <span className="nav-icon" aria-hidden="true">▦</span>
          My tasks
          <span className="nav-count">{counts.total}</span>
        </button>
        <div className="sidebar-bottom">
          <div className="avatar" aria-hidden="true">Y</div>
          <div className="profile-copy">
            <strong>My workspace</strong>
            <span>Personal plan</span>
          </div>
          <span className="profile-menu" aria-hidden="true">···</span>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumbs"><span>Workspace</span><span className="crumb-slash">/</span><strong>My tasks</strong></div>
          <div className="topbar-note" aria-live="polite">
            <span className={`status-dot ${error ? 'status-dot-error' : ''}`} />
            {isLoading ? 'Loading workspace' : error ? 'Needs attention' : 'All changes saved'}
          </div>
        </header>

        <section className="page-content">
          <div className="welcome-row">
            <div>
              <p className="eyebrow">YOUR OVERVIEW</p>
              <h1>Make room for<br className="mobile-break" /> great work.</h1>
              <p className="intro">A little progress each day adds up to big results.</p>
            </div>
            <button className="primary-button" type="button" onClick={() => openTaskDialog({ ...blankTask })}>
              <span aria-hidden="true">＋</span> New task
            </button>
          </div>

          <section className="stats-grid" aria-label="Task summary">
            <StatCard label="Total tasks" value={counts.total} icon="▤" tone="violet" />
            <StatCard label="In progress" value={counts.progress} icon="◷" tone="blue" />
            <StatCard label="To do" value={counts.todo} icon="◌" tone="amber" />
            <StatCard label="Completed" value={counts.done} icon="✓" tone="green" />
          </section>

          <section className="tasks-section">
            <div className="section-heading">
              <div><h2>Tasks</h2><p>Keep your next steps in sight.</p></div>
              <label className="search-box">
                <span aria-hidden="true">⌕</span>
                <input type="search" placeholder="Search tasks" value={search} onChange={(event) => setSearch(event.target.value)} aria-label="Search tasks" />
                <kbd>/</kbd>
              </label>
            </div>

            <div className="filter-row" role="tablist" aria-label="Filter tasks">
              {filters.map((filter) => (
                <button
                  className={`filter-tab ${activeFilter === filter ? 'filter-tab-active' : ''}`}
                  key={filter}
                  type="button"
                  role="tab"
                  aria-selected={activeFilter === filter}
                  onClick={() => setActiveFilter(filter)}
                >
                  {filter}
                  {filter === 'All tasks' && <span className="filter-count">{counts.total}</span>}
                </button>
              ))}
            </div>

            {error && (
              <div className="error-banner" role="alert">
                <span>{error}</span>
                <button type="button" onClick={loadTasks}>Retry</button>
              </div>
            )}

            <div className="task-list">
              <div className="task-list-header"><span>TASK</span><span>PRIORITY</span><span>DUE DATE</span><span>STATUS</span><span /></div>
              {isLoading ? (
                <div className="empty-state"><div className="loader" /><p>Loading your tasks…</p></div>
              ) : visibleTasks.length ? (
                visibleTasks.map((task) => (
                  <TaskRow
                    key={task._id}
                    task={task}
                    onEdit={() => openTaskDialog(task)}
                    onDelete={() => deleteTask(task)}
                    onStatusChange={(status) => updateStatus(task, status)}
                  />
                ))
              ) : (
                <div className="empty-state">
                  <div className="empty-icon">✳</div>
                  <h3>{search ? 'No matching tasks' : activeFilter === 'All tasks' ? 'A fresh start' : `No ${activeFilter.toLowerCase()} tasks`}</h3>
                  <p>{search ? 'Try another search or clear the search field.' : 'Add a task to turn your plans into progress.'}</p>
                  {!search && activeFilter === 'All tasks' && (
                    <button className="secondary-button" type="button" onClick={() => openTaskDialog({ ...blankTask })}>Create your first task</button>
                  )}
                </div>
              )}
            </div>
          </section>
          <footer className="page-footer"><span>Built for thoughtful progress.</span><span>Taskline <i>•</i> MERN stack</span></footer>
        </section>
      </main>

      {dialogTask && (
        <TaskDialog
          task={dialogTask}
          isSaving={isSaving}
          saveError={dialogError}
          onClose={() => !isSaving && setDialogTask(null)}
          onSave={saveTask}
        />
      )}
    </div>
  )
}

function StatCard({ label, value, icon, tone }) {
  return (
    <article className="stat-card">
      <div className={`stat-icon ${tone}`}>{icon}</div>
      <p>{label}</p>
      <strong>{value}</strong>
    </article>
  )
}

function TaskRow({ task, onEdit, onDelete, onStatusChange }) {
  const dueDate = task.dueDate
    ? new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' }).format(new Date(`${task.dueDate.slice(0, 10)}T00:00:00`))
    : 'No date'

  return (
    <article className="task-row">
      <div className="task-title-cell">
        <span className={`task-check ${task.status === 'Done' ? 'task-check-done' : ''}`} aria-hidden="true">{task.status === 'Done' ? '✓' : ''}</span>
        <div className="task-copy">
          <button type="button" className={`task-title ${task.status === 'Done' ? 'task-title-done' : ''}`} onClick={onEdit}>{task.title}</button>
          {task.description && <span className="task-description">{task.description}</span>}
        </div>
      </div>
      <div className="task-priority"><span className={`priority-dot priority-${task.priority.toLowerCase()}`} />{task.priority}</div>
      <div className="task-date">{dueDate}</div>
      <div>
        <label className="visually-hidden" htmlFor={`status-${task._id}`}>Status for {task.title}</label>
        <select id={`status-${task._id}`} className={`status-select status-${task.status.toLowerCase().replace(' ', '-')}`} value={task.status} onChange={(event) => onStatusChange(event.target.value)}>
          <option>To do</option><option>In progress</option><option>Done</option>
        </select>
      </div>
      <div className="row-actions">
        <button type="button" aria-label={`Edit ${task.title}`} onClick={onEdit}>✎</button>
        <button type="button" aria-label={`Delete ${task.title}`} onClick={onDelete}>×</button>
      </div>
    </article>
  )
}

function TaskDialog({ task, isSaving, saveError, onClose, onSave }) {
  const [values, setValues] = useState({
    title: task.title || '',
    description: task.description || '',
    status: task.status || 'To do',
    priority: task.priority || 'Medium',
    dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
  })
  const [formError, setFormError] = useState('')

  function updateField(event) {
    setValues((current) => ({ ...current, [event.target.name]: event.target.value }))
  }

  async function submit(event) {
    event.preventDefault()
    if (!values.title.trim()) {
      setFormError('Add a task name before saving.')
      return
    }
    setFormError('')
    await onSave({ ...values, title: values.title.trim(), description: values.description.trim() })
  }

  return (
    <div className="dialog-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="dialog" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
        <div className="dialog-heading">
          <div><p className="eyebrow">{task._id ? 'KEEP IT MOVING' : 'START SOMETHING GOOD'}</p><h2 id="dialog-title">{task._id ? 'Edit task' : 'Create a task'}</h2></div>
          <button type="button" className="dialog-close" aria-label="Close dialog" onClick={onClose}>×</button>
        </div>
        <form onSubmit={submit}>
          <label className="form-field">Task name <span className="required">*</span>
            <input autoFocus maxLength="80" name="title" value={values.title} onChange={updateField} placeholder="e.g. Sketch the onboarding flow" required />
          </label>
          <label className="form-field">Description <span className="optional">Optional</span>
            <textarea maxLength="500" name="description" value={values.description} onChange={updateField} placeholder="Add a few helpful details…" rows="3" />
          </label>
          <div className="form-grid">
            <label className="form-field">Status
              <select name="status" value={values.status} onChange={updateField}><option>To do</option><option>In progress</option><option>Done</option></select>
            </label>
            <label className="form-field">Priority
              <select name="priority" value={values.priority} onChange={updateField}><option>Low</option><option>Medium</option><option>High</option></select>
            </label>
          </div>
          <label className="form-field">Due date <span className="optional">Optional</span>
            <input type="date" name="dueDate" value={values.dueDate} onChange={updateField} />
          </label>
          {(formError || saveError) && <p className="form-error" role="alert">{formError || saveError}</p>}
          <div className="dialog-actions">
            <button type="button" className="secondary-button" onClick={onClose} disabled={isSaving}>Cancel</button>
            <button type="submit" className="primary-button" disabled={isSaving}>{isSaving ? 'Saving…' : task._id ? 'Save changes' : 'Create task'}</button>
          </div>
        </form>
      </section>
    </div>
  )
}

export default App
