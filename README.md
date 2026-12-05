# Student Management REST API

A backend REST API built with Node.js, Express.js, and MySQL. It supports student registration and CRUD operations.

## Requirements
- Node.js and npm
- MySQL Server (MySQL Workbench is optional)
- Postman

## 1. Create the database
Open MySQL Workbench or the MySQL command-line client and run `database/schema.sql`.

## 2. Configure environment variables
Copy `.env.example` to a new file named `.env`, then enter your local MySQL password and settings.

```env
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=student_management
```

Do not upload `.env` to GitHub.

## 3. Install dependencies
```bash
npm install
```

## 4. Start the server
```bash
npm run dev
```
The API runs at `http://localhost:5000`.

## 5. Test in Postman
Import `postman/Student-Management-API.postman_collection.json`.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Verify API and MySQL connectivity |
| POST | `/api/students` | Register a student |
| GET | `/api/students` | Retrieve all students |
| GET | `/api/students/1` | Retrieve one student |
| PUT | `/api/students/1` | Update a student |
| DELETE | `/api/students/1` | Delete a student |

POST and PUT JSON body:
```json
{
  "name": "Aarav Kumar",
  "email": "aarav@example.com",
  "course": "Information Technology",
  "age": 20
}
```

## Project structure
```text
student-management-rest-api/
├── config/db.js
├── controllers/studentController.js
├── database/schema.sql
├── postman/Student-Management-API.postman_collection.json
├── routes/studentRoutes.js
├── .env.example
├── .gitignore
├── package.json
├── README.md
└── server.js
```

## Notes
This project is a local backend API, not a public hosted API. SQL statements use parameterized queries. Keep your real `.env` file private.
