var express = require("express");
var router = express.Router();
var Product = require("../schemas/product");

// GET ALL - Không cần truy vấn, bỏ qua sản phẩm đã xoá mềm
router.get("/", async (req, res) => {
  try {
    const products = await Product.find({ isDeleted: false }).populate("category");
    res.status(200).json(products);
  } catch (err) {
    res.status(500).json({ message: "Lỗi server", error: err.message });
  }
});

// GET BY ID - Đọc 1 sản phẩm theo ID
router.get("/:id", async (req, res) => {
  try {
    const product = await Product.findOne({
      _id: req.params.id,
      isDeleted: false,
    }).populate("category");

    if (!product) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }
    res.status(200).json(product);
  } catch (err) {
    res.status(500).json({ message: "Lỗi server", error: err.message });
  }
});

// POST - Tạo sản phẩm mới
router.post("/", async (req, res) => {
  try {
    const newProduct = new Product({
      title: req.body.title,
      slug: req.body.slug,
      price: req.body.price,
      description: req.body.description,
      images: req.body.images,
      category: req.body.category,
    });
    const saved = await newProduct.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ message: "Dữ liệu không hợp lệ", error: err.message });
  }
});

// PUT - Cập nhật sản phẩm theo ID
router.put("/:id", async (req, res) => {
  try {
    const updated = await Product.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      {
        title: req.body.title,
        slug: req.body.slug,
        price: req.body.price,
        description: req.body.description,
        images: req.body.images,
        category: req.body.category,
      },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }
    res.status(200).json(updated);
  } catch (err) {
    res.status(400).json({ message: "Dữ liệu không hợp lệ", error: err.message });
  }
});

// DELETE - Xoá mềm (soft delete) theo ID
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await Product.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      { isDeleted: true },
      { new: true }
    );

    if (!deleted) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }
    res.status(200).json({ message: "Xoá sản phẩm thành công" });
  } catch (err) {
    res.status(500).json({ message: "Lỗi server", error: err.message });
  }
});

module.exports = router;