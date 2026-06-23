const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const Application = require('../models/Application');
const Company = require('../models/Company');
const Job = require('../models/Job');

// Employer dashboard stats
router.get('/dashboard', protect, authorize('employer'), async (req, res, next) => {
  try {
    const company = await Company.findOne({ owner: req.user._id });
    if (!company) return res.status(200).json({ success: true, data: { hasCompany: false } });

    const [jobStats, appStats, recentApps, newAppCount] = await Promise.all([
      Job.aggregate([
        { $match: { company: company._id } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Application.aggregate([
        { $match: { company: company._id } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Application.find({ company: company._id })
        .populate('applicant', 'fullName avatar city experienceLevel')
        .populate('job', 'title')
        .sort({ createdAt: -1 })
        .limit(5),
      Application.countDocuments({ company: company._id, isRead: false }),
    ]);

    const jobMap = {};
    jobStats.forEach(({ _id, count }) => { jobMap[_id] = count; });
    const appMap = {};
    appStats.forEach(({ _id, count }) => { appMap[_id] = count; });
    const totalApps = appStats.reduce((a, b) => a + b.count, 0);

    return res.status(200).json({
      success: true,
      data: {
        hasCompany: true,
        company,
        jobs: {
          total: Object.values(jobMap).reduce((a, b) => a + b, 0),
          pending: jobMap['pending'] || 0,
          approved: jobMap['approved'] || 0,
          rejected: jobMap['rejected'] || 0,
        },
        applications: {
          total: totalApps,
          new: newAppCount,
          shortlisted: appMap['Shortlisted'] || 0,
          interviewing: (appMap['Interview Scheduled'] || 0) + (appMap['Interview Completed'] || 0),
          hired: appMap['Hired'] || 0,
          statusBreakdown: appMap,
        },
        recentApplications: recentApps,
      },
    });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
