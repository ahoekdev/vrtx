[private]
default:
    @just --list

# Start everything in the compose file (Postgres)
services:
    docker compose up -d

# Stop the compose services
services-down:
    docker compose down

# Run the API on http://localhost:5080 (applies migrations on startup)
api:
    dotnet run --project api/Vrtx.Api

# Run the API tests (needs Docker for the Postgres Testcontainer)
[working-directory: 'api']
api-test:
    dotnet test

# Run the web app on http://localhost:3000
[working-directory: 'web']
web:
    npm run dev

# Lint the web app
[working-directory: 'web']
web-lint:
    npm run lint

# Install web and API dependencies; creates web/.env.local if it is missing
setup:
    cd web && npm ci
    [ -f web/.env.local ] || cp web/.env.example web/.env.local
    dotnet restore api
