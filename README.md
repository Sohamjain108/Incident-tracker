# Incident Tracker

A small MERN app for teams to record outages and follow them until they are fixed, so that nothing gets lost in chat.

![Screenshot](docs/screenshot.png)

## Features
- Report an incident with a title, details and severity
- Move it from open to acknowledged to resolved (steps cannot be skipped)
- Timeline of notes and status changes
- Filter by status and severity; delete incidents
- Validation and clear error messages

## Technologies
MongoDB, Mongoose, Express 5, React, Vite, Node.js (20 or newer), Node's built-in test runner

## Architecture
React (port 5173) → `/api` proxy → Express (port 5000) → MongoDB

    server/src/server.js    connects to the database, starts the API
    server/src/app.js       routes and error handling
    server/src/Incident.js  data model and status rules
    server/test/            API tests
    client/src/             React screen (App.jsx) and API helper (api.js)

| Method | Route | Purpose |
|---|---|---|
| GET | /api/incidents?status=&severity= | List and filter |
| POST | /api/incidents | Create |
| PATCH | /api/incidents/:id/advance | Next status |
| POST | /api/incidents/:id/notes | Add note |
| DELETE | /api/incidents/:id | Delete |

## Setup and run
You need Node.js 20+ and MongoDB (local, or a free MongoDB Atlas cluster).

Terminal 1:

    cd server
    npm install
    cp .env.example .env   # Windows: copy .env.example .env
    npm run dev

Terminal 2:

    cd client
    npm install
    npm run dev

Open http://localhost:5173. With Atlas, put your connection string in `server/.env`.

## Testing
Run `cd server && npm test` with MongoDB running locally (or set `TEST_MONGO_URI` to a throwaway database, because the tests delete it afterwards). The 3 tests cover validation, the full workflow, filters and invalid ids.

## Known limitations
- No login, so anyone who can reach the app can change data
- No pagination or editing of an incident
- Two people advancing the same incident at once are not handled
- No automated frontend tests

## AI Development Experience

The initial version of this project was scaffolded with Claude. Subsequent exploration, testing, and feature work were performed using **Code0** in VS Code, with all changes manually reviewed and verified.

### Code0 Task Log

| Task | How Code0 Helped | Verification | Outcome |
|---|---|---|---|
| **Codebase walkthrough:** Trace how clicking **Report incident** persists to MongoDB | _[e.g., Summarized request flow from React form submit to Mongoose `create()`]_ | _[e.g., Cross-checked against `client/src/App.jsx`, `client/src/api.js`, `server/src/app.js`, and `server/src/Incident.js`]_ | _[e.g., Accurate / Minor correction noted]_ |
| **API testing:** Add a test for posting a note to a non-existent incident | _[e.g., Added a 404 test case to `server/test/api.test.js`]_ | _[e.g., Ran `cd server && npm test` with local MongoDB / `TEST_MONGO_URI`]_ | _[e.g., Passed (X/X tests) / Fixed assertion]_ |
| **Enhancement / Refactor:** _[Edit incident title OR split `App.jsx` into components]_ | _[e.g., Implemented backend route + UI / Extracted child components]_ | _[e.g., Verified UI flow, edge cases, `npm run build`, and `npm test`]_ | _[e.g., Merged as-is / Revised before keeping]_ |

### Notes on Review & Debugging
- _[Document any prompt refinements, manual fixes, or inaccuracies caught during verification.]_
- _[Document any environment issues encountered, e.g., MongoDB setup or dependency warnings.]_
