# Smart Study Planner

**Plan Your Learning. Stay Consistent. Reach Your Goals.**

Smart Study Planner (StudyFlow) is a responsive MERN application for organizing study sessions, tracking progress, and planning study time. It uses a React client, an Express REST API, and MongoDB through Mongoose.

## Features

- Register and sign in with bcrypt-hashed passwords and seven-day JWTs.
- Create, view, edit, complete, and delete personal study sessions.
- Authenticated APIs scope every session query and mutation to the signed-in user.
- Dashboard with today's schedule, daily and weekly progress, planned/completed minutes, and Due Now, Upcoming, and Overdue reminders.
- Monday-to-Sunday weekly planner and monthly calendar with date selection and date-prefilled session creation.
- Search by subject or topic, date/status filters, and upcoming/latest sorting.
- Subject/topic grouping with completed and pending topic counts.
- Study analytics with weekly summaries, subject study time, session status breakdowns, and CSS-based visualizations.
- A client-only 25-minute focus timer; finishing a timer never changes a planned session's status.
- Profile name editing, responsive layouts, inline form validation, loading and empty states, and actionable success/error messages.

## Project structure

```text
client/       React 18 + Vite application
server/       Express API, authentication, and Mongoose models
postman/      Importable API test collection
```

The database has exactly two application schemas: `User` and `StudySession`. Dashboard statistics, calendar data, subject summaries, analytics, and reminder state are derived from the signed-in user's study-session records; they are not stored as extra schemas.

## Prerequisites

- Node.js 18 or newer and npm.
- MongoDB Community Server running locally.

## Run locally

1. Copy `server/.env.example` to `server/.env`. The example points to `mongodb://127.0.0.1:27017/smart-study-planner`; replace the JWT placeholder with a random secret of at least 32 characters. Keep any existing secrets when updating the file.
2. Copy `client/.env.example` to `client/.env` if the API is not at `http://localhost:5000/api`; set `VITE_API_URL`.
3. Install dependencies:

   ```bash
   npm run install:all
   ```

4. Start the API and client in separate terminals:

   ```bash
   npm run dev:server
   npm run dev:client
   ```

5. Open `http://localhost:5173`. The API health check is at `http://localhost:5000/api/health`.

Never commit `.env` files. MongoDB creates the database and `users` / `studysessions` collections on the first successful writes. In Compass, connect to `mongodb://127.0.0.1:27017`.

## API reference

All request/response bodies are JSON. Protected endpoints require `Authorization: Bearer <JWT>`.

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | No | Create an account and return a JWT |
| `POST` | `/api/auth/login` | No | Authenticate and return a JWT |
| `GET` | `/api/auth/me` | Yes | Get the signed-in user's profile |
| `PUT` | `/api/auth/profile` | Yes | Update the signed-in user's name |
| `GET` | `/api/health` | No | Check API availability |
| `POST` | `/api/sessions` | Yes | Create a study session |
| `GET` | `/api/sessions` | Yes | List own sessions; optional `?studyDate=YYYY-MM-DD` |
| `GET` | `/api/sessions/:id` | Yes | View one of own sessions |
| `PUT` | `/api/sessions/:id` | Yes | Update own session fields |
| `DELETE` | `/api/sessions/:id` | Yes | Delete own session |

Study session fields: `subject` (2–80 characters), `topic` (up to 120), `studyDate` (`YYYY-MM-DD`), `duration` (integer, 5–720 minutes), `reminderTime` (24-hour `HH:MM`), `status` (`Pending` or `Completed`), and the required owner `user` reference. Create requests require subject, study date, reminder time, and duration; status defaults to `Pending`. Updates may include any subset. Non-owner access returns 404 to avoid disclosing another user's records. The dashboard calculates daily completion as completed sessions divided by today's sessions; weekly and subject study time totals use completed session durations.

## Postman verification

Import `postman/Smart-Study-Planner.postman_collection.json` into Postman. Register or login first; the collection saves the JWT and created session ID. Use the profile requests to verify the authenticated profile and name update, then run create, list, get, update, and delete in order. The protected-route-without-token request should return `401`. To test ownership isolation, create a second account and attempt to get/update/delete the first account's session; each should return `404`. Registering an already-used email should return `409`; invalid payloads should return `400`.

## Local MongoDB verification

- Confirm the `MongoDB` Windows service is running, then connect Compass to `mongodb://127.0.0.1:27017`.
- Register a user and create a session in the app. Compass should show `smart-study-planner.users` and `smart-study-planner.studysessions`; each session's `user` ObjectId references the owning user `_id`.
- Passwords are bcrypt hashes and are excluded from profile and authentication responses.
- The API starts only after MongoDB connects; startup errors are reported rather than silently ignored.

## AI-assisted development record

The following prompts document AI assistance used to plan and review the implementation. Review notes describe the resulting human checks to perform; they are not a claim that external services or Postman were run.

1. **Prompt:** “Build a junior-developer-friendly MERN study planner with register/login, protected CRUD sessions, personal data isolation, and a responsive daily dashboard.”  
   **Review notes:** Confirmed the repository contains only the two requested Mongoose models. Reviewed all session query/update/delete filters to ensure they include the authenticated user ID.
2. **Prompt:** “Review the session API for validation, authentication boundaries, and useful error responses; keep the API small and explain the Postman checks.”  
   **Review notes:** Added ID/date/time/duration and text validation, 401/404/409 responses, and a collection covering auth and CRUD. A second-account ownership test remains an explicit manual Postman check.
3. **Prompt:** “Review the React study planner for practical responsive behavior, form validation, due/overdue reminders, and daily progress without adding unnecessary product features.”  
   **Review notes:** Checked the date/time-based reminder rules and that completed sessions are excluded from reminders. Verify on mobile widths and compare reminders against the local device clock during manual acceptance testing.
4. **Prompt:** “Expand StudyFlow with a responsive weekly planner, monthly calendar, session search and filters, subject organization, database-derived analytics, profile editing, and a 25-minute focus timer without adding models or changing session ownership rules.”  
   **Review notes:** Browser-checked the feature routes at mobile width, calendar session selection and date prefill, custom-duration editing, and timer restart behavior. Confirmed the signed-in dashboard updates from the user's saved MongoDB sessions and remains empty when that user has no sessions.

## Current limitations

- Reminder status is calculated in the browser using the learner's local clock and timezone.
- Tokens are stored in browser local storage; use HTTPS in deployment and sign out on shared devices.
- This project intentionally does not include recurring schedules, notifications, or administrative roles.
