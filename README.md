# TaskManager

TaskManager is a full-stack task tracking application with an ASP.NET Core backend, a React/TypeScript web client, and integration tests.

## Repository layout

- `TaskTracker/` - ASP.NET Core backend and MongoDB integration
- `task-web/` - React, TypeScript, and Vite web application
- `TaskTracker.Tests/` - xUnit API integration tests
- `TaskTracker.worktrees/` - additional backend workspace snapshot
- `docs/`, `aiflow/`, and `.aiflow/` - project documentation and configuration

## Prerequisites

- .NET 10 SDK
- MongoDB
- Node.js and npm

## Backend

From the repository root:

```bash
cd TaskTracker
dotnet restore
dotnet run --launch-profile http
```

The default HTTP profile is available at `http://localhost:5283`.

Configure MongoDB and Auth0 in `TaskTracker/appsettings.json` or environment-specific configuration. Do not commit secrets or local environment files.

## Web application

From the repository root:

```bash
cd task-web
npm install
npm run dev
```

Create `task-web/.env.local` from the required local configuration if Auth0 settings are not provided another way:

```text
VITE_AUTH0_DOMAIN=your-auth0-domain
VITE_AUTH0_CLIENT_ID=your-client-id
VITE_AUTH0_AUDIENCE=your-api-audience
```

Useful frontend commands:

```bash
npm run build
npm run lint
npm run preview
```

## Tests

Run the backend test project from the repository root:

```bash
dotnet test TaskTracker.Tests/TaskTracker.Tests.csproj
```

## Security

Never commit database credentials, Auth0 secrets, access tokens, or local `.env` files. Build outputs and dependencies are excluded through `.gitignore`.
