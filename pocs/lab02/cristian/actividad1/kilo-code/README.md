# Hello API - Kilo Code

A minimal Express API built with TypeScript that exposes a `GET /hello` endpoint accepting a `name` query parameter.

## Prerequisites

- Node.js (v16 or later)
- npm

## Installation

```bash
npm install
```

## Build

```bash
npm run build
```

## Run the Server

```bash
npm run dev
```

The server will start at `http://localhost:3000`.

### Example requests

```bash
curl "http://localhost:3000/hello?name=Cristian"
# -> {"message":"Hello, Cristian"}

curl "http://localhost:3000/hello"
# -> {"error":"Missing required query parameter: name"}
```

## Run the Tests

```bash
npm test
```