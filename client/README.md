# Full Stack Student Management System — React Frontend

This `client` folder is the React frontend for the existing Student Management REST API.

## Features
- Register a student
- View all students
- Search by student name, email, course, or ID (client-side filtering)
- Edit student details
- Delete a student
- Backend connection status and refresh

## Stack
React, Vite, JavaScript, CSS, Node.js, Express.js, MySQL.

## Run locally

1. Start the MySQL service.
2. Start the existing backend from the project root (the folder containing the backend `package.json`):

   ```bash
   npm run dev
   ```

   The backend should be available at `http://localhost:5000`.

3. Open a second terminal and enter the frontend folder:

   ```bash
   cd client
   npm install
   ```

4. Copy `.env.example` to `.env` (optional when using the default local API URL):

   ```env
   VITE_API_BASE_URL=http://localhost:5000/api
   ```

5. Start React:

   ```bash
   npm run dev
   ```

6. Open the local URL printed by Vite, normally `http://localhost:5173`.

## API routes used
- `GET /api/health`
- `GET /api/students`
- `POST /api/students`
- `PUT /api/students/:id`
- `DELETE /api/students/:id`

Search currently filters the loaded student records in the React frontend; it does not require an additional backend route.

## Deployment note
The React frontend and Express API must both be hosted for a public live demo. Set `VITE_API_BASE_URL` to the deployed backend's `/api` URL when building the frontend. Configure the backend's CORS policy to allow the deployed frontend origin. Never expose MySQL credentials or the backend `.env` file in the frontend or GitHub.
