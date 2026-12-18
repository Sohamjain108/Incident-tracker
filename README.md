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

## AI development experience
The first version of this project was generated with Claude.

Code0 tasks (fill in only what you actually did):

| Task | How Code0 helped | What I verified | Outcome |
|---|---|---|---|
| | | | |
