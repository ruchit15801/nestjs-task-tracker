## Overview

Task Tracker is a Nest.js service backed by MongoDB and TypeORM. It lets you manage teams, capture team members, and create tasks that stay tied to specific assignees. Every endpoint requires a bearer token so the API can be demoed safely in Postman.

## Tech stack

- Nest.js 11 with strict validation and DTOs
- TypeORM with MongoDB (mongodb driver)
- JWT authentication with custom guard
- Class-validator and class-transformer for runtime validation

## Getting started

1. Install dependencies
   ```
   npm install
   ```
2. Start MongoDB (choose one):
   - **Docker**: `docker run -d --name task-mongo -p 27017:27017 mongo:7`
   - **Local**: Ensure MongoDB service is running on `localhost:27017`
   - **Atlas**: Use your MongoDB Atlas connection string
3. Duplicate `env.sample` to `.env` and set the right values:
   - `MONGO_URI`: MongoDB connection string (e.g., `mongodb://localhost:27017/task_tracker`)
   - `DB_NAME`: Database name
   - `AUTH_USERNAME` and `AUTH_PASSWORD`: Credentials for login endpoint
   - `JWT_SECRET`: Secret for signing tokens
4. Start the API
   ```
   npm run start:dev
   ```
5. Import `postman/task-tracker.postman_collection.json` into Postman. Update the `teamId`, `memberId`, and `taskId` collection variables as you move through the workflow.

## Environment variables

| key           | description                                       |
| ------------- | ------------------------------------------------- |
| PORT          | API port, defaults to 3000                        |
| MONGO_URI     | MongoDB connection string                         |
| DB_NAME       | Database name                                     |
| AUTH_USERNAME | Hardcoded username accepted by the login endpoint |
| AUTH_PASSWORD | Hardcoded password accepted by the login endpoint |
| JWT_SECRET    | Secret used to sign access tokens                 |

## API workflow

1. `POST /api/auth/login` with the configured credentials to obtain an access token.
2. `POST /api/teams` to create a team and seed members in one call.
3. `POST /api/teams/:teamId/members` when you need to extend the roster.
4. `POST /api/tasks` to create dated tasks, optionally assigning them to an existing member.
5. `GET /api/tasks` for a full list including assignee and team context.
6. `PATCH /api/tasks/:id` to update status, due dates, or assignment.

## Testing

`npm run build` compiles the project and acts as a CI safety net before sharing the code. Use Postman for functional verification as outlined above.
