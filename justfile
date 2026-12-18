[private]
default:
    @just --list

# Start everything in the compose file (Postgres, Mailpit)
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

# Run the web unit tests (Vitest, ADR 0018)
[working-directory: 'web']
web-test:
    npm test

# Run the web app on http://localhost:3000
[working-directory: 'web']
web:
    npm run dev

# Run the end-to-end tests against the real stack; starts Postgres and Mailpit, then the API and web app on 5081 and 3001 (ADR 0015)
e2e *args:
    docker compose up -d
    cd web && npx playwright test {{args}}

# Lint the web app
[working-directory: 'web']
web-lint:
    npm run lint

# Lint the web app's CSS (CSS Modules) with stylelint
[working-directory: 'web']
web-stylelint:
    npm run lint:css

# Fail if a model change has no migration (dotnet-ef is a local tool in api/)
[working-directory: 'api']
api-migrations-check:
    dotnet ef migrations has-pending-model-changes --project Vrtx.Api

# Fail if any C# file is not formatted (whitespace, code style and analyzer fixes)
api-format-check:
    dotnet format api/Vrtx.slnx --verify-no-changes

# Fail if web/openapi.json is out of date with the API (the Debug build rewrites it)
api-spec-check:
    dotnet build api/Vrtx.Api
    git diff --exit-code web/openapi.json

# Format the web app with Prettier
[working-directory: 'web']
web-format:
    npm run format

# Fail if any web file is not formatted with Prettier
[working-directory: 'web']
web-format-check:
    npm run format:check

# Regenerate the web API client from web/openapi.json (npm install also does this)
[working-directory: 'web']
web-generate:
    npm run generate

# Type-check the web app against the generated client
[working-directory: 'web']
web-typecheck:
    npm run typecheck

# Print a new certificate for encrypting the Data Protection keys: paste it into Railway's DataProtection__Certificate on api (ADR 0023)
dp-cert:
    @openssl req -x509 -newkey rsa:3072 -sha256 -days 3650 -noenc -subj "/CN=vrtx data protection" -keyout - -out - 2>/dev/null

# Install web and API dependencies; creates web/.env.local if it is missing
setup:
    npm ci
    cd web && npm ci
    cd web && npx playwright install chromium
    [ -f web/.env.local ] || cp web/.env.example web/.env.local
    dotnet restore api
    cd api && dotnet tool restore
