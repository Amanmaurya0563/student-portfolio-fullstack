
const express = require("express");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const initSqlJs = require("sql.js");

const app = express();
const PORT = process.env.PORT || 3000;


const DB_DIR = process.env.DATA_DIR || path.join(__dirname, "data");
const DB_FILE = path.join(DB_DIR, "portfolio.sqlite");


app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

let db;

// ===============================
// ADMIN AUTHENTICATION
// ===============================

function requireAdmin(req, res, next) {
  const password = process.env.ADMIN_PASSWORD;

  if (!password) {
    return res.status(503).json({
      error: "Admin password is not configured."
    });
  }

  const auth = req.headers.authorization || "";

if (!auth.startsWith("Basic ")) {
  res.set("WWW-Authenticate", 'Basic realm="Admin"');

  return res.status(401).json({
    error: "Admin login required."
  });
}


  let credentials;

  try {
    credentials = Buffer.from(
      auth.slice(6),
      "base64"
    ).toString("utf8");
  } catch {
    return res.status(401).json({
      error: "Invalid login."
    });
  }

  const separator = credentials.indexOf(":");

  const username =
    separator >= 0 ? credentials.slice(0, separator) : "";

  const suppliedPassword =
    separator >= 0 ? credentials.slice(separator + 1) : "";

  const expected = Buffer.from(password);
  const supplied = Buffer.from(suppliedPassword);

  const validPassword =
    expected.length === supplied.length &&
    crypto.timingSafeEqual(expected, supplied);

  if (username !== "admin" || !validPassword) {
    return res.status(401).json({
      error: "Incorrect username or password."
    });
  }

  next();
}

// ===============================
// DATABASE FUNCTION
// ===============================

function saveDatabase() {
  const data = db.export();

  fs.writeFileSync(DB_FILE, Buffer.from(data));
}

// ===============================
// START SERVER
// ===============================

async function startServer() {

  fs.mkdirSync(DB_DIR, { recursive: true });

  const SQL = await initSqlJs();

  if (fs.existsSync(DB_FILE)) {
    const fileBuffer = fs.readFileSync(DB_FILE);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);

  saveDatabase();

  // ===============================
  // HEALTH CHECK
  // ===============================

  app.get("/api/health", (req, res) => {
    res.json({
      status: "ok",
      message: "Portfolio backend is running."
    });
  });

  // ===============================
  // PORTFOLIO DATA
  // ===============================

  app.get("/api/portfolio", (req, res) => {

    res.json({
      name: "Aman Maurya",

      role: "BSc (Hons) Computer Science & AI Student",

      about: "I am a Computer Science and Artificial Intelligence student passionate about software development, problem solving and building real-world applications. I enjoy working with C++, Python, Java and modern web technologies while exploring AI and Machine Learning.",

      skills: [
        "C++",
        "Python",
        "Java",
        "JavaScript",
        "HTML",
        "CSS",
        "Data Structures & Algorithms",
        "Machine Learning",
        "Deep Learning",
        "TensorFlow",
        "NumPy",
        "Pandas",
        "SQL"
      ],

      projects: [
        {
          title: "Student Portfolio",
          description: "A full-stack personal portfolio built using HTML, CSS, JavaScript, Node.js, Express and SQLite.",
          tag: "Full Stack"
        },
        {
          title: "Machine Learning Projects",
          description: "Exploring machine learning algorithms, data preprocessing and predictive modelling using Python.",
          tag: "AI / ML"
        },
        {
          title: "Data Structures Practice",
          description: "Solving programming problems using C++ and Java to improve problem-solving skills.",
          tag: "Programming"
        }
      ]
    });

  });

  // ===============================
  // SAVE CONTACT MESSAGE
  // PUBLIC ROUTE
  // ===============================

  app.post("/api/messages", (req, res) => {

    const { name, email, message } = req.body || {};

    if (
      typeof name !== "string" || !name.trim() ||
      typeof email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      typeof message !== "string" || !message.trim()
    ) {
      return res.status(400).json({
        error: "Please provide a name, valid email address and message."
      });
    }

    const statement = db.prepare(
      "INSERT INTO messages (name, email, message) VALUES (?, ?, ?)"
    );

    statement.run([
      name.trim(),
      email.trim(),
      message.trim()
    ]);

    statement.free();

    saveDatabase();

    res.status(201).json({
      success: true,
      message: "Your message was saved successfully."
    });

  });

  // ===============================
  // VIEW CONTACT MESSAGES
  // ADMIN ONLY
  // ===============================

  app.get("/api/messages", requireAdmin, (req, res) => {

    const results = db.exec(
      "SELECT id, name, email, message, created_at FROM messages ORDER BY id DESC"
    );

    if (results.length === 0) {
      return res.json([]);
    }

    const columns = results[0].columns;

    const messages = results[0].values.map(row =>
      Object.fromEntries(
        columns.map((column, index) => [
          column,
          row[index]
        ])
      )
    );

    res.json(messages);

  });

  // ===============================
  // DELETE CONTACT MESSAGE
  // ADMIN ONLY
  // ===============================

  app.delete("/api/messages/:id", requireAdmin, (req, res) => {

    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({
        error: "Invalid message ID."
      });
    }

    const statement = db.prepare(
      "DELETE FROM messages WHERE id = ?"
    );

    statement.run([id]);

    const changes = db.getRowsModified();

    statement.free();

    saveDatabase();

    if (changes === 0) {
      return res.status(404).json({
        error: "Message not found."
      });
    }

    res.json({
      success: true,
      message: "Message deleted successfully."
    });

  });

  // ===============================
  // START LISTENING
  // ===============================

  app.listen(PORT, () => {

    console.log(
      `\nStudent Portfolio is running at http://localhost:${PORT}`
    );

    console.log(
      "Backend health check: http://localhost:" + PORT + "/api/health\n"
    );

  });

}

startServer().catch((error) => {

  console.error("Could not start the application:", error);

  process.exit(1);

});
