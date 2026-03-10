var express = require("express");
var router = express.Router();
const mysql = require('mysql2');

// Tạo kết nối MySQL
const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'NNPTUD_C3'
});

// GET ALL - Không cần truy vấn, bỏ qua sản phẩm đã xoá mềm
router.get("/", (req, res) => {
  pool.query('SELECT * FROM products WHERE isDeleted = 0', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  }); 
});

// GET BY ID - Đọc 1 sản phẩm theo ID
router.get("/:id", (req, res) => {
  pool.query('SELECT * FROM products WHERE id = ? AND isDeleted = 0', [req.params.id], (err, results) => {
    if (err) return res.status(500).json({ message: "Lỗi server", error: err.message });
    if (!results.length) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }
    res.status(200).json(results[0]);
  });
});

// POST - Tạo sản phẩm mới
router.post("/", (req, res) => {
  const { title, slug, price, description, images, category } = req.body;
  const query = 'INSERT INTO products (title, slug, price, description, images, category) VALUES (?, ?, ?, ?, ?, ?)';
  pool.query(query, [title, slug, price, description, images, category], (err, result) => {
    if (err) {
      return res.status(400).json({ message: "Dữ liệu không hợp lệ", error: err.message });
    }
    res.status(201).json({ id: result.insertId, title, slug, price, description, images, category });
  }); 
});

// PUT - Cập nhật sản phẩm theo ID
router.put("/:id", (req, res) => {
  const { title, slug, price, description, images, category } = req.body;
  const query = 'UPDATE products SET title = ?, slug = ?, price = ?, description = ?, images = ?, category = ? WHERE id = ? AND isDeleted = 0';
  pool.query(query, [title, slug, price, description, images, category, req.params.id], (err, result) => {
    if (err) {
      return res.status(400).json({ message: "Dữ liệu không hợp lệ", error: err.message });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }
    res.status(200).json({ message: "Cập nhật sản phẩm thành công" });
  }); 
});

// DELETE - Xoá mềm (soft delete) theo ID
router.delete("/:id", (req, res) => {
  const query = 'UPDATE products SET isDeleted = 1 WHERE id = ?';
  pool.query(query, [req.params.id], (err, result) => {
    if (err) {
      return res.status(500).json({ message: "Lỗi server", error: err.message });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }
    res.status(200).json({ message: "Xoá sản phẩm thành công" });
  });
});

module.exports = router;