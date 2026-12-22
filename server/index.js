import 'dotenv/config'
import express from 'express'
import mongoose from 'mongoose'
import Task from './models/Task.js'
import { validateTaskInput } from './taskValidation.js'

const app = express()
const port = Number(process.env.PORT) || 5000

app.use(express.json({ limit: '20kb' }))

app.get('/api/health', (_request, response) => {
  response.json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected' })
})

app.get('/api/tasks', async (_request, response, next) => {
  try {
    const tasks = await Task.find().sort({ createdAt: -1 }).lean()
    response.json(tasks)
  } catch (error) {
    next(error)
  }
})

app.post('/api/tasks', async (request, response, next) => {
  const { error, value } = validateTaskInput(request.body)
  if (error) return response.status(400).json({ message: error })
  try {
    const task = await Task.create(value)
    response.status(201).json(task)
  } catch (createError) {
    next(createError)
  }
})

app.patch('/api/tasks/:id', async (request, response, next) => {
  if (!mongoose.isValidObjectId(request.params.id)) {
    return response.status(400).json({ message: 'Task ID is invalid.' })
  }
  const { error, value } = validateTaskInput(request.body, { partial: true })
  if (error) return response.status(400).json({ message: error })
  try {
    const task = await Task.findByIdAndUpdate(request.params.id, value, { new: true, runValidators: true })
    if (!task) return response.status(404).json({ message: 'Task was not found.' })
    response.json(task)
  } catch (updateError) {
    next(updateError)
  }
})

app.delete('/api/tasks/:id', async (request, response, next) => {
  if (!mongoose.isValidObjectId(request.params.id)) {
    return response.status(400).json({ message: 'Task ID is invalid.' })
  }
  try {
    const task = await Task.findByIdAndDelete(request.params.id)
    if (!task) return response.status(404).json({ message: 'Task was not found.' })
    response.status(204).end()
  } catch (deleteError) {
    next(deleteError)
  }
})

app.use((error, _request, response, _next) => {
  if (error instanceof SyntaxError && 'body' in error) {
    return response.status(400).json({ message: 'Request body must be valid JSON.' })
  }
  console.error(error)
  response.status(500).json({ message: 'Something went wrong. Please try again.' })
})

if (!process.env.MONGODB_URI) {
  console.error('MONGODB_URI is required. Copy .env.example to .env and configure your MongoDB connection.')
  if (!process.env.VERCEL) process.exitCode = 1
} else {
  try {
    await mongoose.connect(process.env.MONGODB_URI)
    if (!process.env.VERCEL) {
      app.listen(port, () => console.log(`Taskline API listening on http://localhost:${port}`))
    }
  } catch (error) {
    console.error('Could not connect to MongoDB:', error.message)
    if (!process.env.VERCEL) process.exitCode = 1
  }
}

export default app
