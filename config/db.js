
const mysql = require("mysql2/promise");

for (const key of ["DB_HOST", "DB_USER", "DB_NAME"]) {
  if (!process.env[key]) throw new Error(`Missing ${key} in .env file`);
}

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  allowPublicKeyRetrieval: true
});

module.exports = pool;
