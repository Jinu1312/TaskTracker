# TaskManager

TaskManager is a full-stack task tracking application with an ASP.NET Core Web API, a React and TypeScript frontend, and API integration tests.

## Repository structure

```text
TasksManager/
├── TaskTracker/       # ASP.NET Core Web API
├── TaskTracker.Tests/ # xUnit integration tests
├── task-web/          # React + TypeScript + Vite frontend
└── README.md
```

## Prerequisites

- .NET 10 SDK
- Node.js and npm
- MongoDB

## Backend API

From the repository root:

```bash
dotnet restore TaskTracker/TaskTracker.csproj
dotnet run --project TaskTracker/TaskTracker.csproj --launch-profile http
```

The default HTTP profile is available at `http://localhost:5283`.

Configure MongoDB and authentication settings using the appropriate application configuration or environment variables. Do not commit secrets.

## Frontend

From the repository root:

```bash
cd task-web
npm install
npm run dev
```

Create `task-web/.env.local` for local Auth0 configuration if required:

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

Run all backend tests through the solution:

```bash
dotnet test TaskTracker/TaskTracker.sln
```

## Security

Never commit database credentials, authentication secrets, access tokens, or local `.env` files. Build outputs and dependencies are excluded through `.gitignore`.
