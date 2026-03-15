const express = require('express');
const router  = express.Router();
const Role    = require('../schemas/roles');
const User    = require('../schemas/users');

// ── GET USERS BY ROLE ────────────────────────────────────
router.get('/:id/users', async (req, res) => {
  try {
    const users = await User.find({ role: req.params.id, isDeleted: false })
                            .populate('role', 'name description');
    res.json({ success: true, data: users });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── CREATE ───────────────────────────────────────────────
router.post('/', async (req, res) => {
  try {
    const role = await Role.create(req.body);
    res.status(201).json({ success: true, data: role });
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
    const roles = await Role.find({ isDeleted: false });
    res.json({ success: true, data: roles });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── GET BY ID ────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const role = await Role.findOne({ _id: req.params.id, isDeleted: false });
    if (!role)
      return res.status(404).json({ success: false, error: 'Role not found' });
    res.json({ success: true, data: role });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── UPDATE ───────────────────────────────────────────────
router.put('/:id', async (req, res) => {
  try {
    const role = await Role.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      req.body,
      { new: true, runValidators: true }
    );
    if (!role)
      return res.status(404).json({ success: false, error: 'Role not found' });
    res.json({ success: true, data: role });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── SOFT DELETE ──────────────────────────────────────────
router.delete('/:id', async (req, res) => { 
  try {
    const role = await Role.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      { isDeleted: true },
      { new: true }
    );
    if (!role)
      return res.status(404).json({ success: false, error: 'Role not found' });
    res.json({ success: true, message: 'Role soft-deleted', data: role });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;