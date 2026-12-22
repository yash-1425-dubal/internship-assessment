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

The original Taskline implementation was completed before the CodeZero reviews below; none of these reviews made code changes. The assessment asks for 3–5 CodeZero activities. Five activities are recorded so far.

### Activity 1 — Tracing React task creation flow

- **Date:** December 22, 2026
- **Prompt:** “Tracing React task creation flow”
- **CodeZero helped by:** Describing the path from the New task button and `TaskDialog` in `src/App.jsx`, through the `POST /api/tasks` route in `server/index.js`, to `validateTaskInput` and `Task.create`. It also summarized the validation layers in the form, API validator, and Mongoose model.
- **CodeZero-reported outcome:** It read four files and made no code changes.
- **Separate verification:** The flow and validation details were cross-checked against `src/App.jsx`, `server/index.js`, `server/taskValidation.js`, and `server/models/Task.js`. `npm test` passed all 5 tests. This verification was performed separately in the coding session; personally review the code and test results before submitting.

### Activity 2 — Task input validation edge case

- **Date:** December 22, 2026
- **Prompt title:** “Task input validation edge case”
- **CodeZero helped by:** Identifying the title-length boundary as worth checking: 80 characters should be accepted, 81 should be rejected, and this boundary was not covered by the existing tests.
- **CodeZero-reported outcome:** `npm test` passed all 5 tests; no code was changed.
- **Separate verification:** `server/taskValidation.test.js` has no title-length boundary test. A direct check of `validateTaskInput` accepted an 80-character title, rejected an 81-character title with the expected message, and accepted 80 characters followed by trailing whitespace after trimming. I reran `npm test`; all 5 tests passed. This verification was performed separately in the coding session; personally review the code and test results before submitting.

### Activity 3 — Tracing API failures in the UI

- **Date:** December 22, 2026
- **Prompt title:** “Tracing API failures in the UI”
- **CodeZero helped by:** Tracing API errors through the shared request helper and the UI's load, save, status, and delete flows. It identified that a failed initial load can show both the error banner and the “A fresh start” empty state, which could imply there are no tasks when loading actually failed.
- **CodeZero-reported outcome:** `npm run lint` and `npm run build` passed; no code was changed.
- **Separate verification:** The initial-load catch sets the error and ends loading while the task list remains empty; the render logic shows the error banner and then the empty state when there are no visible tasks. I reran `npm run lint` and `npm run build`; both passed. This was a source-level verification performed separately in the coding session; personally review the UI behavior before submitting.

### Activity 4 — Reviewing task-form keyboard accessibility

- **Date:** December 22, 2026
- **Prompt title:** “Review task form keyboard accessibility”
- **CodeZero helped by:** Reviewing the task dialog, form labels, and task controls. It reported missing dialog focus containment and focus restoration, no Escape-to-close behavior, and filter tabs that do not respond to arrow keys. It also reported that the fields and task controls have accessible names and can be reached and activated by keyboard.
- **CodeZero-reported outcome:** Chromium review; no code was changed.
- **Separate verification:** On the live demo, pressing Escape left the dialog open; Tab moved from “Create task” to controls outside the dialog; closing with Cancel left focus on the document body; and ArrowRight did not change the selected filter tab. Source inspection confirmed the dialog's `aria-modal`, title-field autofocus, labels, and absence of Escape/focus-management and arrow-key handlers. The accessibility issues remain unfixed.

### Activity 5 — Verifying deployed API routing

- **Date:** December 22, 2026
- **Prompt:** “Explain how the deployed frontend routes `/api` requests to the serverless API. Check the relevant configuration and identify a verification step. Don’t change code.”
- **CodeZero helped by:** Explaining that `vercel.json` rewrites `/api/(.*)` to `/api`, which routes to `api/index.js`; that entry point exports the Express app from `server/index.js`.
- **CodeZero-reported outcome:** The public `/api/health` check returned HTTP 200 with `{"status":"ok","database":"disconnected"}`. No code was changed.
- **Separate verification:** I inspected `vercel.json` and `api/index.js` and requested the public health endpoint. It returned HTTP 200 with `{"status":"ok","database":"connected"}` during this separate check, so the database status differed from CodeZero's observation.

Record only additional CodeZero activities that were actually performed, along with their prompts, what CodeZero contributed, your own verification, and the outcome.

## Deployment and submission

## Links

- GitHub repository: https://github.com/yash-1425-dubal/internship-assessment
- Live demo: https://internship-assessment-one.vercel.app

The live application is deployed on Vercel and the production MongoDB URI is stored as a Vercel secret. Never put database credentials in source control.
