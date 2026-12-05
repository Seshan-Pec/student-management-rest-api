const pool = require("../config/db");

function parseStudentId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function validateStudent(body) {
  const { name, email, course } = body;
  const age = body.age === undefined || body.age === "" ? null : Number(body.age);

  if (typeof name !== "string" || !name.trim()) return { error: "Name is required." };
  if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))  {
    return { error: "A valid email address is required." };
  }
  if (typeof course !== "string" || !course.trim()) return { error: "Course is required." };
  if (age !== null && (!Number.isInteger(age) || age < 1 || age > 120)) {
    return { error: "Age must be a whole number between 1 and 120." };
  }

  return { value: { name: name.trim(), email: email.trim().toLowerCase(), course: course.trim(), age } };
}

async function createStudent(req, res) {
  const checked = validateStudent(req.body);
  if (checked.error) return res.status(400).json({ success: false, message: checked.error });

  try {
    const { name, email, course, age } = checked.value;
    const [result] = await pool.execute(
      "INSERT INTO students (name, email, course, age) VALUES (?, ?, ?, ?)",
      [name, email, course, age]
    );
    const [rows] = await pool.execute(
      "SELECT id, name, email, course, age, created_at, updated_at FROM students WHERE id = ?",
      [result.insertId]
    );
    return res.status(201).json({ success: true, message: "Student registered successfully.", data: rows[0] });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") return res.status(409).json({ success: false, message: "This email is already registered." });
    console.error("Create student error:", error.message);
    return res.status(500).json({ success: false, message: "Could not register student." });
  }
}

async function getAllStudents(req, res) {
  try {
    const [rows] = await pool.execute(
      "SELECT id, name, email, course, age, created_at, updated_at FROM students ORDER BY id DESC"
    );
    return res.status(200).json({ success: true, count: rows.length, data: rows });
  } catch (error) {
    console.error("Get students error:", error.message);
    return res.status(500).json({ success: false, message: "Could not retrieve students." });
  }
}

async function getStudentById(req, res) {
  const id = parseStudentId(req.params.id);
  if (!id) return res.status(400).json({ success: false, message: "Student ID must be a positive integer." });

  try {
    const [rows] = await pool.execute(
      "SELECT id, name, email, course, age, created_at, updated_at FROM students WHERE id = ?", [id]
    );
    if (rows.length === 0) return res.status(404).json({ success: false, message: "Student not found." });
    return res.status(200).json({ success: true, data: rows[0] });
  } catch (error) {
    console.error("Get student error:", error.message);
    return res.status(500).json({ success: false, message: "Could not retrieve student." });
  }
}

async function updateStudent(req, res) {
  const id = parseStudentId(req.params.id);
  if (!id) return res.status(400).json({ success: false, message: "Student ID must be a positive integer." });

  const checked = validateStudent(req.body);
  if (checked.error) return res.status(400).json({ success: false, message: checked.error });

  try {
    const { name, email, course, age } = checked.value;
    const [result] = await pool.execute(
      "UPDATE students SET name = ?, email = ?, course = ?, age = ? WHERE id = ?",
      [name, email, course, age, id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ success: false, message: "Student not found." });

    const [rows] = await pool.execute(
      "SELECT id, name, email, course, age, created_at, updated_at FROM students WHERE id = ?", [id]
    );
    return res.status(200).json({ success: true, message: "Student updated successfully.", data: rows[0] });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") return res.status(409).json({ success: false, message: "This email is already registered." });
    console.error("Update student error:", error.message);
    return res.status(500).json({ success: false, message: "Could not update student." });
  }
}

async function deleteStudent(req, res) {
  const id = parseStudentId(req.params.id);
  if (!id) return res.status(400).json({ success: false, message: "Student ID must be a positive integer." });

  try {
    const [result] = await pool.execute("DELETE FROM students WHERE id = ?", [id]);
    if (result.affectedRows === 0) return res.status(404).json({ success: false, message: "Student not found." });
    return res.status(200).json({ success: true, message: "Student deleted successfully." });
  } catch (error) {
    console.error("Delete student error:", error.message);
    return res.status(500).json({ success: false, message: "Could not delete student." });
  }
}

module.exports = { createStudent, getAllStudents, getStudentById, updateStudent, deleteStudent };