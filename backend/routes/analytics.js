// routes/analytics.js
const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const Application = require('../models/Application');
const Job = require('../models/Job');

router.get('/employer', protect, authorize('employer'), async (req, res, next) => {
  try {
    const Company = require('../models/Company');
    const company = await Company.findOne({ owner: req.user._id });
    if (!company) return res.status(200).json({ success: true, data: {} });

    const [jobStats, applicationStats, hireRate, topJobs] = await Promise.all([
      Job.aggregate([
        { $match: { company: company._id } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Application.aggregate([
        { $match: { company: company._id } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Application.countDocuments({ company: company._id, status: 'Hired' }),
      Job.find({ company: company._id, status: 'approved' })
        .sort({ applicationCount: -1 })
        .limit(5)
        .select('title applicationCount viewCount publishedAt'),
    ]);

    const jobStatsMap = {};
    jobStats.forEach(({ _id, count }) => { jobStatsMap[_id] = count; });
    const appStatsMap = {};
    applicationStats.forEach(({ _id, count }) => { appStatsMap[_id] = count; });
    const totalApplications = applicationStats.reduce((a, b) => a + b.count, 0);

    return res.status(200).json({
      success: true,
      data: {
        jobs: jobStatsMap,
        applications: appStatsMap,
        totalApplications,
        hireRate: totalApplications > 0 ? ((hireRate / totalApplications) * 100).toFixed(1) : 0,
        topJobs,
      },
    });
  } catch (e) { next(e); }
});

module.exports = router;
