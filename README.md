## Overview

Task Tracker is a Nest.js service backed by MySQL and TypeORM. It lets you manage teams, capture team members, and create tasks that stay tied to specific assignees. Every endpoint requires a bearer token so the API can be demoed safely in Postman.

## Tech stack

- Nest.js 11 with strict validation and DTOs
- TypeORM with MySQL (mysql2 driver)
- JWT authentication with Passport
- Class-validator and class-transformer for runtime validation

## Getting started

1. Install dependencies
   ```
   npm install
   ```
2. Duplicate `env.sample` to `.env` and set the right values for your workstation. The DB fields must point to a reachable MySQL instance and the auth fields power the login endpoint.
3. Create the database defined in `DB_NAME` if it does not exist. Schema objects are generated automatically through TypeORM synchronize during development.
4. Start the API
   ```
   npm run start:dev
   ```
5. Import `postman/task-tracker.postman_collection.json` into Postman. Update the `teamId`, `memberId`, and `taskId` collection variables as you move through the workflow.

## Environment variables

| key           | description                                       |
| ------------- | ------------------------------------------------- |
| PORT          | API port, defaults to 3000                        |
| DB_HOST       | MySQL host                                        |
| DB_PORT       | MySQL port, defaults to 3306                      |
| DB_USERNAME   | MySQL user                                        |
| DB_PASSWORD   | MySQL password                                    |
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
