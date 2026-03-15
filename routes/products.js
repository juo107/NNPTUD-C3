
var express = require('express');
var router = express.Router();
let productModel = require('../schemas/products');

// GET ALL - lấy tất cả sản phẩm chưa xoá mềm
router.get('/', async function (req, res, next) {
  let result = await productModel.find({
    isDeleted: false
  })
  res.send(result);
});

// GET BY ID
router.get('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let result = await productModel.findOne({
      isDeleted: false,
      _id: id
    })
    if (result) {
      res.send(result);
    } else {
      res.status(404).send({ message: "ID NOT FOUND" });
    }
  } catch (error) {
    res.status(404).send({ message: error.message });
  }
});

// POST - Tạo sản phẩm mới
router.post('/', async function (req, res, next) {
  let newProduct = new productModel(req.body);
  await newProduct.save();
  res.send(newProduct)
})

// PUT - Cập nhật sản phẩm
router.put('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let updatedItem = await productModel.findByIdAndUpdate(id, req.body, {
      new: true
    });
    res.send(updatedItem)
  } catch (error) {
    res.status(404).send({ message: error.message });
  }
});

// DELETE - Xoá mềm
router.delete('/:id', async function (req, res, next) {
  try {
    let id = req.params.id;
    let updatedItem = await productModel.findByIdAndUpdate(id, {
      isDeleted: true
    }, {
      new: true
    });
    res.send(updatedItem)
  } catch (error) {
    res.status(404).send({ message: error.message });
  }
});

module.exports = router;