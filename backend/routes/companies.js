// routes/companies.js
const express = require('express');
const router = express.Router();
const Company = require('../models/Company');
const { protect, authorize } = require('../middleware/auth');

router.get('/', async (req, res, next) => {
  try {
    const { page = 1, limit = 20, industry, region, search } = req.query;
    const query = { isActive: true };
    if (industry) query.industry = industry;
    if (region) query.region = region;
    if (search) query.$or = [{ name: { $regex: search, $options: 'i' } }];

    const [companies, total] = await Promise.all([
      Company.find(query).sort({ isVerified: -1, createdAt: -1 }).skip((page - 1) * limit).limit(parseInt(limit)),
      Company.countDocuments(query),
    ]);
    return res.status(200).json({ success: true, data: companies, total });
  } catch (e) { next(e); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const company = await Company.findById(req.params.id).populate('owner', 'fullName email');
    if (!company) return res.status(404).json({ success: false, message: 'Company not found.' });
    return res.status(200).json({ success: true, data: company });
  } catch (e) { next(e); }
});

router.post('/', protect, authorize('employer'), async (req, res, next) => {
  try {
    const existing = await Company.findOne({ owner: req.user._id });
    if (existing) return res.status(409).json({ success: false, message: 'Company profile already exists.' });
    const company = await Company.create({ ...req.body, owner: req.user._id });
    const User = require('../models/User');
    await User.findByIdAndUpdate(req.user._id, { company: company._id });
    return res.status(201).json({ success: true, data: company });
  } catch (e) { next(e); }
});

router.put('/my', protect, authorize('employer'), async (req, res, next) => {
  try {
    const company = await Company.findOneAndUpdate(
      { owner: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!company) return res.status(404).json({ success: false, message: 'Company not found.' });
    return res.status(200).json({ success: true, data: company });
  } catch (e) { next(e); }
});

router.get('/my/profile', protect, authorize('employer'), async (req, res, next) => {
  try {
    const company = await Company.findOne({ owner: req.user._id });
    return res.status(200).json({ success: true, data: company });
  } catch (e) { next(e); }
});

module.exports = router;
