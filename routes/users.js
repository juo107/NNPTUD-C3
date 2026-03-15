const express = require('express');
const router  = express.Router();
const User    = require('../schemas/users');

// ── ENABLE ───────────────────────────────────────────────
router.post("/enable", async (req, res) => {
  const { email, username } = req.body;

  // ✅ Validate input
  if (!email || !username)
    return res.status(400).json({ 
      success: false, 
      error: 'email và username là bắt buộc' 
    });

  try {
    const user = await User.findOneAndUpdate(
      { email, username, isDeleted: false },  // ✅ thêm isDeleted
      { status: true },
      { new: true }
    );

    if (!user)
      return res.status(404).json({ 
        success: false, 
        error: 'Thông tin không chính xác hoặc user không tồn tại' 
      });

    res.json({ success: true, message: 'User enabled', data: user });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message }); // ✅ try/catch
  }
});

// ── DISABLE ──────────────────────────────────────────────
router.post("/disable", async (req, res) => {
  const { email, username } = req.body;

  // ✅ Validate input
  if (!email || !username)
    return res.status(400).json({ 
      success: false, 
      error: 'email và username là bắt buộc' 
    });

  try {
    const user = await User.findOneAndUpdate(
      { email, username, isDeleted: false },  // ✅ thêm isDeleted
      { status: false },
      { new: true }
    );

    if (!user)
      return res.status(404).json({ 
        success: false, 
        error: 'Thông tin không chính xác hoặc user không tồn tại' 
      });

    res.json({ success: true, message: 'User disabled', data: user });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message }); // ✅ try/catch
  }
});

// ── CREATE ───────────────────────────────────────────────
router.post('/', async (req, res) => {
  try {
    const user = await User.create(req.body);
    res.status(201).json({ success: true, data: user });
  } catch (err) {
    if (err.code === 11000) {
      const field = Object.keys(err.keyValue)[0];
      return res.status(409).json({ success: false, error: `${field} đã tồn tại` });
    }
    res.status(400).json({ success: false, error: err.message });
  }
});

// ── GET ALL ──────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const users = await User.find({ isDeleted: false })
                            .populate('role', 'name description');
    res.json({ success: true, data: users });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── GET BY ID ────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findOne({ _id: req.params.id, isDeleted: false })
                           .populate('role', 'name description');
    if (!user)
      return res.status(404).json({ success: false, error: 'User not found' });
    res.json({ success: true, data: user });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── UPDATE ───────────────────────────────────────────────
router.put('/:id', async (req, res) => {
  try {
    const user = await User.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      req.body,
      { new: true, runValidators: true }
    );
    if (!user)
      return res.status(404).json({ success: false, error: 'User not found' });
    res.json({ success: true, data: user });
  } catch (err) {
    if (err.code === 11000) {
      const field = Object.keys(err.keyValue)[0];
      return res.status(409).json({ success: false, error: `${field} đã tồn tại` });
    }
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── SOFT DELETE ──────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  try {
    const user = await User.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      { isDeleted: true },
      { new: true }
    );
    if (!user)
      return res.status(404).json({ success: false, error: 'User not found' });
    res.json({ success: true, message: 'User soft-deleted', data: user });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;