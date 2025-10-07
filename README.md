## BridgeChat

BridgeChat is a minimal, real-time one-to-one chat demo built with Node.js, Express, Socket.IO and PostgreSQL (via Sequelize). It provides simple registration and login, a user list, chat history, and real-time messaging between two users.

Why "BridgeChat"?
- "Bridge" communicates the idea of connecting people and bridging conversations between two users in a lightweight way.
- "Chat" describes the real-time messaging focus. Together, BridgeChat is a short, memorable name that highlights the project's purpose: a small, reliable bridge for conversations.

## Tech stack
- Backend: Node.js, Express, Socket.IO, Sequelize (Postgres)
- Database: PostgreSQL
- Frontend: Static HTML/CSS/vanilla JS (Bootstrap for styles)
- Dev / orchestration: Docker & Docker Compose

## Features
- Register / Login (passwords hashed with bcrypt)
- List other users and select one to chat with
- Fetch chat history between two users
- Real-time messaging using Socket.IO
- Simple Docker Compose setup for local development

## Repo structure

- `backend/` — Express server, Sequelize models, DB connection
  - `server.js` — main server with REST endpoints and Socket.IO handlers
  - `db.js` — Sequelize instance (reads DB config from env)
  - `models/` — `User.js`, `Message.js` models
- `frontend/` — static HTML pages: `index.html`, `register.html`, `users.html`, `chat.html`
- `docker-compose.yml` — ready-made compose file: Postgres, backend, frontend

## Quick start (recommended: Docker Compose)

Prerequisites:
- Docker and Docker Compose installed on your machine

1) From the repository root run:

```powershell
docker-compose up --build
```

2) Open the frontend in your browser:
- http://localhost:8080 for the frontend (served by the frontend service)
- Backend API: http://localhost:3000

Docker Compose in this repository will:
- start a Postgres container with DB named `chatdb`
- build and run the backend on port 3000
- build and run the frontend on port 8080 (mapped to nginx default 80 inside the container)

## Running the backend locally (without Docker)

1) Install dependencies:

```powershell
cd backend
npm install
```

2) Create a `.env` file in `backend/` with the following variables (example):

```
DB_HOST=localhost
DB_USER=postgres
DB_PASS=postgres
DB_NAME=chatdb
```

3) Start a Postgres instance locally (or point the `.env` variables at an existing Postgres server), then run:

```powershell
npm start
```

The backend will listen on port `3000` by default (see `server.js`).

## Frontend (static)

The frontend is pure static HTML/JS files in `frontend/`. For local development you can simply open `frontend/index.html` in a browser, or serve the folder with a static server. The pages expect the backend API at `http://localhost:3000`.

## API Reference

All API requests use JSON. The backend provides a small set of endpoints used by the static frontend.

- POST /register
  - Body: { "username": string, "password": string }
  - Response: { success: true, user: { id, username, ... } } or 400 if username is taken

- POST /login
  - Body: { "username": string, "password": string }
  - Response: { success: true, user } or 401 on invalid credentials

- GET /users/:username
  - Returns list of other users (excludes the provided username)

- GET /messages/:user1/:user2
  - Returns the chat history between two users (ordered by createdAt asc)

Notes:
- Passwords are stored hashed using `bcrypt`.
- The API returns simple JSON shapes suitable for the frontend; there is no JWT/session management in this demo (the frontend stores the username in localStorage).

## Socket.IO events

Socket server is available at `http://localhost:3000` and expects the following events:

- `join` (client -> server)
  - Payload: room (string). The frontend creates a deterministic room name for two users: `[userA,userB].sort().join('-')` and emits `join` with that room.

- `message` (client -> server)
  - Payload: { sender: string, receiver: string, content: string }
  - Server flow: resolves both users, saves a `Message` record (senderId, receiverId, content), then emits `message` to the same room with `{ sender, content }`.

- `message` (server -> clients in room)
  - Payload: { sender: string, content: string }

This simple room strategy keeps messages scoped to the two participants.

## Database models (high level)

- User
  - id (PK), username (unique), password (hashed)

- Message
  - id, senderId (FK -> User), receiverId (FK -> User), content, createdAt

Sequelize models live in `backend/models/` and are synced automatically on server start (`sequelize.sync()` in `server.js`).

## Environment variables

The backend reads these environment variables (used in `db.js`):

- DB_HOST — host for Postgres (docker-compose uses `db` service name)
- DB_USER — Postgres user
- DB_PASS — Postgres password
- DB_NAME — Postgres database name

When running with Docker Compose the `docker-compose.yml` in the repo root already injects these for the backend service.

## Security and limitations

- This project is a demo and intentionally simple. Important security/production features are not included:
  - No authentication tokens (JWT) or server sessions
  - No rate limiting or input validation beyond basic checks
  - No TLS/HTTPS configuration
  - Passwords are hashed, but user enumeration and other concerns are not addressed here

Use this project as a learning/demo app. For production use, add proper authentication, validation, and secure deployment practices.

## Next steps / suggestions

- Add JWT-based authentication or server sessions
- Add message timestamps and delivery/read receipts
- Implement pagination for message history
- Improve UX: message bubbles, timestamps, typing indicators
- Add tests (backend API + small integration for sockets)

## Contact / License

This repository is a small demo. Feel free to reuse or adapt the code. No license file is included — add one if you plan to publish or distribute.
