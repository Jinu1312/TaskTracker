# TaskTracker

A REST API for managing tasks, built with ASP.NET Core and MongoDB.

## Project URL

- Roadmap project: https://roadmap.sh/projects/task-tracker
- GitHub repository: https://github.com/Jinu1312/TaskTracker

## Features

- Create tasks
- List tasks, optionally filtered by status
- Get task details
- Update task descriptions
- Update task status
- Delete tasks
- Health and database connectivity checks

## API routes

The task endpoints are available under `/api/tasks`.

Once a task is saved as done its status is locked: `PUT /api/tasks/{id}` and `PATCH /api/tasks/{id}/status` answer 400 with the code `task_status_locked` if asked to reopen it.

`GET /api/users/me` returns the signed-in user's saved name (`null` until one is saved), and `PUT /api/users/me` saves it.

## Running

Build and run the application:

```bash
dotnet restore
dotnet run
```
