# API Testing Guide

## Prerequisites

### 1. Start MongoDB

Choose one option:

**Option A: Local MongoDB (if installed)**

```bash
# Windows - Check if MongoDB service is running
# Open Services (services.msc) and start "MongoDB" service
# OR run:
net start MongoDB
```

**Option B: Docker (Recommended)**

```bash
docker run -d --name task-mongo -p 27017:27017 mongo:7
```

**Option C: MongoDB Atlas (Cloud)**

- Create free cluster at https://www.mongodb.com/cloud/atlas
- Get connection string and update `.env` file

### 2. Create `.env` file

Create `server/.env` file with:

```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/task_tracker
DB_NAME=task_tracker
AUTH_USERNAME=admin@example.com
AUTH_PASSWORD=secret
JWT_SECRET=replace_this_secret
```

## Running Tests

### Step 1: Start Server

```bash
cd server
npm run start:dev
```

Wait for: `Nest application successfully started`

### Step 2: Run Test Script

```bash
node test-apis.js
```

## Manual Testing with Postman

### 1. Login

- **POST** `http://localhost:3000/api/auth/login`
- Body:

```json
{
  "username": "admin@example.com",
  "password": "secret"
}
```

- Copy `access_token` from response

### 2. Create Team

- **POST** `http://localhost:3000/api/teams`
- Headers: `Authorization: Bearer <token>`
- Body:

```json
{
  "name": "Development Team",
  "members": [
    {
      "name": "Riya Patel",
      "email": "riya@example.com",
      "role": "Manager"
    },
    {
      "name": "Arjun Shah",
      "email": "arjun@example.com",
      "role": "Engineer"
    }
  ]
}
```

- Save `_id` and first member's `_id` from response

### 3. Create Task

- **POST** `http://localhost:3000/api/tasks`
- Headers: `Authorization: Bearer <token>`
- Body:

```json
{
  "title": "Design System Implementation",
  "description": "Create reusable component library",
  "dueDate": "2025-12-15T10:00:00.000Z",
  "priority": "high",
  "status": "pending",
  "assigneeId": "<member_id_from_step_2>"
}
```

### 4. Get All Tasks (with assignee)

- **GET** `http://localhost:3000/api/tasks`
- Headers: `Authorization: Bearer <token>`
- Response includes tasks with `assignee` object populated

### 5. Update Task

- **PATCH** `http://localhost:3000/api/tasks/<task_id>`
- Headers: `Authorization: Bearer <token>`
- Body:

```json
{
  "status": "in_progress",
  "priority": "medium"
}
```

### 6. Get All Teams

- **GET** `http://localhost:3000/api/teams`
- Headers: `Authorization: Bearer <token>`

## Expected Results

✅ All endpoints should return proper status codes:

- Login: `201 Created`
- Create Team: `201 Created`
- Create Task: `201 Created`
- Get Tasks: `200 OK`
- Update Task: `200 OK`
- Get Teams: `200 OK`

✅ Tasks should include `assignee` object with member details
✅ Teams should include `members` array
✅ All operations should persist in MongoDB

## Troubleshooting

**MongoDB Connection Error:**

- Ensure MongoDB is running on port 27017
- Check `.env` file has correct `MONGO_URI`
- For Docker: `docker ps` to verify container is running

**401 Unauthorized:**

- Check Bearer token is valid
- Token expires after 8 hours, login again

**404 Not Found:**

- Ensure server is running on port 3000
- Check route paths match exactly

