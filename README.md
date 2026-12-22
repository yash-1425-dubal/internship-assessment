# Taskline — Project tracker

Taskline is a small, responsive task-tracking app built with MongoDB, Express, React, and Node.js. Create, edit, search, filter, reprioritize, complete, and delete tasks from a single workspace.

## Features

- Create, edit, and delete tasks with a confirmation before deletion.
- Set status (To do, In progress, Done), priority (Low, Medium, High), and an optional due date.
- Search task titles and descriptions; filter by status.
- Summary cards update as task data changes.
- Express API validates input, reports errors, and persists tasks in MongoDB.
- Responsive layout and accessible form labels, status controls, and error messages.

## Requirements

- Node.js 20.19+ (or 22.12+)
- npm
- MongoDB Community Server or a MongoDB Atlas database

## Run locally

1. Install dependencies:

   ```sh
   npm install
   ```

2. Start a local MongoDB with Docker Desktop:

   ```sh
   docker --context default compose up -d
   ```

   The database is bound to localhost and its data persists in a Docker volume. Alternatively, use an Atlas connection string in `.env`.

3. Create a `.env` file based on `.env.example`. The example URI connects to the local Docker database. Never commit `.env` or share database credentials.

4. Start the API and frontend:

   ```sh
   npm run dev
   ```

4. Open the Vite URL printed in the terminal (normally `http://localhost:5173`). The Vite development server proxies `/api` requests to the Express API on port 5000.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Run the API and Vite frontend with file watching |
| `npm run build` | Create the production frontend bundle in `dist/` |
| `npm run server` | Run the API without file watching |
| `npm run test` | Run task-input validation tests |
| `npm run lint` | Run Oxlint |

The API health endpoint is `GET /api/health`; it reports the MongoDB connection state. Task endpoints are `GET /api/tasks`, `POST /api/tasks`, `PATCH /api/tasks/:id`, and `DELETE /api/tasks/:id`.

## Project structure

```text
server/
  index.js              Express API and MongoDB connection
  models/Task.js        Mongoose task model
  taskValidation.js     Request validation and normalization
  taskValidation.test.js
src/
  App.jsx               React workspace and task workflows
  App.css               Responsive application styling
```

## Architecture

The React client communicates with the Express REST API using JSON. Express validates request fields before MongoDB writes, and Mongoose enforces the task schema. The task model includes a title, description, status, priority, optional due date, and timestamps. The frontend displays server errors instead of assuming writes succeeded.

## Testing checklist

After connecting MongoDB and starting the app:

1. Create a task with a title, description, status, priority, and date; confirm it appears in the list and summary counts.
2. Edit the task, refresh the page, and confirm the updated values persist.
3. Change status from the list; verify the status filter and counts reflect the change.
4. Search by a word in the title or description, then clear the search.
5. Delete a task and verify it disappears after confirming; cancel a second delete to verify it stays.
6. Submit a blank title and an invalid date through the API; confirm the server returns a clear validation error.

Automated validation tests can be run with `npm test`. The MongoDB-backed browser flows require a configured database and should be manually exercised with the checklist above.

## Code0 usage notes

The assessment email asks candidates to use the Code0 VS Code extension and document 3–5 activities, including what was independently verified and the outcome. This project was prepared in this coding session; do not claim Code0 was used for these changes. If you continue development with Code0, keep a truthful record of each prompt/workflow, what you checked yourself, and the resulting change before submitting.

## Deployment and submission

This repository is prepared for local development; it has not been published or deployed. Before sharing it, create a public GitHub repository, deploy the frontend and API with a MongoDB connection configured in the hosting provider's secret environment variables, and add your real repository/demo URLs here and to your submission email. Never put database credentials in source control.
