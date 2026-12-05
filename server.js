require("dotenv").config();

const express = require("express");
const cors = require("cors");
const studentRoutes = require("./routes/studentRoutes");
const pool = require("./config/db");

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({
    message: "Student Management REST API is running",
    endpoints: {
      health: "GET /api/health",
      students: "GET /api/students"
    }
  });
});

app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.status(200).json({ success: true, message: "API and MySQL connection are working" });
  } catch (error) {
    console.error("Health check failed:", error.message);
    res.status(503).json({ success: false, message: "API is running, but the MySQL connection failed" });
  }
});

app.use("/api/students", studentRoutes);

app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
});

app.use((err, req, res, next) => {
  console.error("Unhandled API error:", err);
  res.status(500).json({ success: false, message: "Internal server error" });
});

async function startServer() {
  try {
    await pool.query("SELECT 1");
    console.log("MySQL connection verified.");
    app.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
  } catch (error) {
    console.error("Could not connect to MySQL:", error.message);
    console.error("Check that MySQL is running and your .env values are correct.");
    process.exit(1);
  }
}

startServer();