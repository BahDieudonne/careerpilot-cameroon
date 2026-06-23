const express = require('express');
const router = express.Router();
const Job = require('../models/Job');
const Company = require('../models/Company');

router.get('/jobs', async (req, res, next) => {
  try {
    const { q, category, region, city, jobType, experienceLevel, workMode, salaryMin, salaryMax, page = 1, limit = 20 } = req.query;

    const query = { status: 'approved', isActive: true, applicationDeadline: { $gte: new Date() } };
    if (q) query.$text = { $search: q };
    if (category) query.category = { $in: Array.isArray(category) ? category : [category] };
    if (region) query['location.region'] = region;
    if (city) query['location.city'] = { $regex: city, $options: 'i' };
    if (jobType) query.jobType = { $in: Array.isArray(jobType) ? jobType : [jobType] };
    if (experienceLevel) query.experienceLevel = { $in: Array.isArray(experienceLevel) ? experienceLevel : [experienceLevel] };
    if (workMode) query.workMode = workMode;
    if (salaryMin) query.salaryMin = { $gte: parseInt(salaryMin) };
    if (salaryMax) query.salaryMax = { $lte: parseInt(salaryMax) };

    const sortOptions = q ? { score: { $meta: 'textScore' }, publishedAt: -1 } : { isFeatured: -1, publishedAt: -1 };

    const [jobs, total] = await Promise.all([
      Job.find(query)
        .populate('company', 'name logo city region isVerified industry')
        .sort(sortOptions)
        .skip((page - 1) * parseInt(limit))
        .limit(parseInt(limit))
        .lean(),
      Job.countDocuments(query),
    ]);

    // Get filter counts
    const [categoryCounts, regionCounts, jobTypeCounts] = await Promise.all([
      Job.aggregate([
        { $match: { status: 'approved', isActive: true, applicationDeadline: { $gte: new Date() } } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 20 },
      ]),
      Job.aggregate([
        { $match: { status: 'approved', isActive: true } },
        { $group: { _id: '$location.region', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Job.aggregate([
        { $match: { status: 'approved', isActive: true } },
        { $group: { _id: '$jobType', count: { $sum: 1 } } },
      ]),
    ]);

    return res.status(200).json({
      success: true,
      data: jobs,
      total,
      pages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      filters: { categories: categoryCounts, regions: regionCounts, jobTypes: jobTypeCounts },
    });
  } catch (e) { next(e); }
});

router.get('/companies', async (req, res, next) => {
  try {
    const { q, industry, region } = req.query;
    const query = { isActive: true };
    if (q) query.$or = [{ name: { $regex: q, $options: 'i' } }, { description: { $regex: q, $options: 'i' } }];
    if (industry) query.industry = industry;
    if (region) query.region = region;

    const companies = await Company.find(query).sort({ isVerified: -1, name: 1 }).limit(20);
    return res.status(200).json({ success: true, data: companies });
  } catch (e) { next(e); }
});

module.exports = router;
