const express = require("express");
const mysql = require("mysql2");
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(bodyParser.json());

const db = mysql.createConnection({
  host: "localhost",
  user: "root",      
  password: "",     
  database: "userdb"
});

db.connect(err => {
  if (err) {
    console.error("❌ Koneksi gagal:", err);
    return;
  }
  console.log("✅ MySQL Connected...");
});

app.post("/users", (req, res) => {
  const { name, email, password } = req.body;

  const checkEmail = "SELECT * FROM users WHERE email = ?";
  db.query(checkEmail, [email], (err, results) => {
    if (err) return res.status(500).json({ error: err });

    if (results.length > 0) {
      return res.status(400).json({ error: "Email sudah terdaftar" });
    }

    const sql = "INSERT INTO users (name, email, password) VALUES (?, ?, ?)";
    db.query(sql, [name, email, password], (err, result) => {
      if (err) return res.status(500).json({ error: err });
      res.json({ message: "User ditambahkan", id: result.insertId, name: name });
    });
  });
});

app.get("/users", (req, res) => {
  db.query("SELECT * FROM users", (err, results) => {
    if (err) return res.status(500).json({ error: err });
    res.json(results);
  });
});

app.get("/users/:id", (req, res) => {
  const { id } = req.params;
  db.query("SELECT * FROM users WHERE id = ?", [id], (err, result) => {
    if (err) return res.status(500).json({ error: err });
    if (result.length === 0) return res.status(404).json({ error: "User tidak ditemukan" });
    res.json(result[0]);
  });
});

app.delete("/users/:id", (req, res) => {
  const { id } = req.params;
  db.query("DELETE FROM users WHERE id = ?", [id], (err, result) => {
    if (err) return res.status(500).json({ error: err });
    if (result.affectedRows === 0) return res.status(404).json({ error: "User tidak ditemukan" });
    res.json({ message: "User dihapus" });
  });
});

app.listen(5000, () => {
  console.log("🚀 Server berjalan di http://localhost:5000");
});
