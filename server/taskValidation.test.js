import test from 'node:test'
import assert from 'node:assert/strict'
import { validateTaskInput } from './taskValidation.js'

test('requires a non-empty task name when creating a task', () => {
  assert.equal(validateTaskInput({ title: '   ' }).error, 'Task name is required.')
})

test('trims accepted text and normalizes an empty date', () => {
  assert.deepEqual(validateTaskInput({
    title: '  Plan release  ',
    description: '  Check the build  ',
    dueDate: '',
  }).value, {
    title: 'Plan release',
    description: 'Check the build',
    dueDate: null,
  })
})

test('rejects unknown fields and invalid enum values', () => {
  assert.match(validateTaskInput({ title: 'Plan', admin: true }).error, /unsupported field/)
  assert.match(validateTaskInput({ title: 'Plan', status: 'Blocked' }).error, /Status must be/)
})

test('validates calendar dates, not only date-shaped strings', () => {
  assert.match(validateTaskInput({ title: 'Plan', dueDate: '2026-02-30' }).error, /valid YYYY-MM-DD/)
})

test('requires at least one supported field for a partial update', () => {
  assert.equal(validateTaskInput({}, { partial: true }).error, 'Provide at least one field to update.')
  assert.deepEqual(validateTaskInput({ status: 'Done' }, { partial: true }).value, { status: 'Done' })
})
