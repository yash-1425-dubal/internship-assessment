const statuses = new Set(['To do', 'In progress', 'Done'])
const priorities = new Set(['Low', 'Medium', 'High'])
const fields = new Set(['title', 'description', 'status', 'priority', 'dueDate'])

function isValidDateOnly(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00.000Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export function validateTaskInput(input, { partial = false } = {}) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    return { error: 'Request body must be an object.' }
  }
  const keys = Object.keys(input)
  if (keys.some((key) => !fields.has(key))) return { error: 'Request contains an unsupported field.' }
  if (partial && keys.length === 0) return { error: 'Provide at least one field to update.' }
  if (!partial && !Object.hasOwn(input, 'title')) return { error: 'Task name is required.' }

  const value = {}
  if (Object.hasOwn(input, 'title')) {
    if (typeof input.title !== 'string' || !input.title.trim()) return { error: 'Task name is required.' }
    if (input.title.trim().length > 80) return { error: 'Task name must be 80 characters or fewer.' }
    value.title = input.title.trim()
  }
  if (Object.hasOwn(input, 'description')) {
    if (typeof input.description !== 'string' || input.description.length > 500) {
      return { error: 'Description must be text with 500 characters or fewer.' }
    }
    value.description = input.description.trim()
  }
  if (Object.hasOwn(input, 'status')) {
    if (!statuses.has(input.status)) return { error: 'Status must be To do, In progress, or Done.' }
    value.status = input.status
  }
  if (Object.hasOwn(input, 'priority')) {
    if (!priorities.has(input.priority)) return { error: 'Priority must be Low, Medium, or High.' }
    value.priority = input.priority
  }
  if (Object.hasOwn(input, 'dueDate')) {
    if (input.dueDate !== '' && !isValidDateOnly(input.dueDate)) return { error: 'Due date must be a valid YYYY-MM-DD date.' }
    value.dueDate = input.dueDate || null
  }
  return { value }
}
