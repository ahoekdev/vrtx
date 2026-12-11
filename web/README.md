# vrtx web

Next.js frontend for vrtx. `/` renders the first page of lodges on the server; **Load more** fetches further pages through `/api/*`, which is rewritten to the API.

## Run locally

From the repo root, start Postgres and the API (it listens on http://localhost:5080):

```bash
docker compose up -d
dotnet run --project api/Vrtx.Api
```

Then, in `web/`:

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open http://localhost:3000.

## Configuration

| Variable  | Used for |
|-----------|----------|
| `API_URL` | Base URL of the API. Read at **build time** for the `/api/*` rewrite and at request time by the page. |

## Deploy

Deployed on Railway as its own service with root directory `web/`. Set `API_URL` on the service to the API's private Railway URL. It must be available during the build, because the rewrite is fixed then.
