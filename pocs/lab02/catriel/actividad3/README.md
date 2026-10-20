# Webinar API

Minimal REST API to retrieve and manage webinar sessions using Node.js, Express, TypeScript, and MongoDB running in Docker, protected by API Key authentication with `standard` and `admin` scopes.

## Requirements & Stack

- **Runtime:** Node.js (>= 20) with ESM modules (`"type": "module"`)
- **Language & Framework:** TypeScript + Express
- **Database:** MongoDB running via Docker (`mongo:7`)
- **Code Quality:** ESLint, Prettier, strict typing without `any`

---

## Environment Setup

Create a `.env` file in the project root (copied from `.env.example`):

```bash
cp .env.example .env
```

Configuration variables:

| Variable            | Description                                   | Default                                |
| ------------------- | --------------------------------------------- | -------------------------------------- |
| `PORT`              | HTTP port the server listens on               | `3005`                                 |
| `DB_URL`            | MongoDB connection string                     | `mongodb://localhost:27017/webinar_db` |
| `DEFAULT_ADMIN_KEY` | Bootstrapped admin API key for initial access | `admin-secret-key-12345`               |

---

## How to Run

### 1. Start MongoDB with Docker

```bash
docker compose up -d
```

To stop MongoDB:

```bash
docker compose down
```

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Run in Development Mode

```bash
pnpm run dev
```

### 4. Build and Start in Production Mode

```bash
pnpm run build
pnpm start
```

### 5. Run Tests

```bash
pnpm test
```

### 6. Lint and Format

```bash
pnpm run lint
pnpm run format
```

---

## Authentication & Scopes

All endpoints under `/webinar` (except `/health`) require the `api-key` header:

```http
api-key: <your-api-key>
```

- **`standard`**: Allows querying a single session via `GET /webinar/sessions?accessToken=<token>`.
- **`admin`**: Allows full management (create sessions, list all sessions, delete sessions, generate new API keys).

---

## Endpoints & Request Examples

Base URL: `http://localhost:3005/webinar`

### 1. Health Check (Free / Public)

```bash
curl -X GET http://localhost:3005/webinar/health
```

**Response (200 OK):**

```json
{
  "status": "ok",
  "uptime": 12.34,
  "timestamp": "2026-10-13T21:50:00.000Z"
}
```

---

### 2. Create API Key (`admin`)

Generate a new API key with a designated scope (`standard` or `admin`):

```bash
curl -X POST http://localhost:3005/webinar/apikeys \
  -H "Content-Type: application/json" \
  -H "api-key: admin-secret-key-12345" \
  -d '{
    "scope": "standard"
  }'
```

**Response (201 Created):**

```json
{
  "apiKey": "key_e4b2d18306df9a1b41c6f4520970cb41",
  "scope": "standard"
}
```

---

### 3. Create Session (`admin`)

```bash
curl -X POST http://localhost:3005/webinar/sessions \
  -H "Content-Type: application/json" \
  -H "api-key: admin-secret-key-12345" \
  -d '{
    "sessionId": "webinar-ts-101",
    "accessCode": "code-xyz-789",
    "description": "Building Scalable APIs with TypeScript and MongoDB",
    "url": "https://webinar.example.com/live/ts-101",
    "video": {
      "hmsToken": "hms_sample_token_123"
    },
    "scene": {
      "glb": "https://assets.example.com/scenes/stage.glb",
      "videoPanels": [
        "https://assets.example.com/videos/screen1.mp4"
      ]
    },
    "netcode": {
      "url": "wss://netcode.example.com",
      "room": "room-ts-101",
      "accessToken": "netcode_access_token_123"
    }
  }'
```

**Response (201 Created):**

```json
{
  "sessionId": "webinar-ts-101",
  "accessCode": "code-xyz-789",
  "description": "Building Scalable APIs with TypeScript and MongoDB",
  "url": "https://webinar.example.com/live/ts-101",
  "video": {
    "hmsToken": "hms_sample_token_123"
  },
  "scene": {
    "glb": "https://assets.example.com/scenes/stage.glb",
    "videoPanels": ["https://assets.example.com/videos/screen1.mp4"]
  },
  "netcode": {
    "url": "wss://netcode.example.com",
    "room": "room-ts-101",
    "accessToken": "netcode_access_token_123"
  },
  "createdAt": "2026-10-13T21:50:00.000Z",
  "updatedAt": "2026-10-13T21:50:00.000Z"
}
```

---

### 4. Get Session by Access Token (`standard` or `admin`)

```bash
curl -X GET "http://localhost:3005/webinar/sessions?accessToken=code-xyz-789" \
  -H "api-key: admin-secret-key-12345"
```

**Response (200 OK):**

Returns the matching `SessionData` object.

---

### 5. List All Sessions (`admin`)

```bash
curl -X GET http://localhost:3005/webinar/sessions \
  -H "api-key: admin-secret-key-12345"
```

**Response (200 OK):**

```json
[
  {
    "sessionId": "webinar-ts-101",
    "accessCode": "code-xyz-789",
    "description": "Building Scalable APIs with TypeScript and MongoDB",
    "url": "https://webinar.example.com/live/ts-101"
  }
]
```

---

### 6. Delete Session (`admin`)

```bash
curl -X DELETE http://localhost:3005/webinar/sessions/webinar-ts-101 \
  -H "api-key: admin-secret-key-12345"
```

**Response (200 OK):**

```json
{
  "message": "Session deleted successfully",
  "sessionId": "webinar-ts-101"
}
```
