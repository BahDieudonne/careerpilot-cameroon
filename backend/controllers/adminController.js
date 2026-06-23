const User = require('../models/User');
const Job = require('../models/Job');
const Application = require('../models/Application');
const Company = require('../models/Company');
const AIRequest = require('../models/AIRequest');
const AdminLog = require('../models/AdminLog');
const Interview = require('../models/Interview');
const Notification = require('../models/Notification');
const { createNotification } = require('../services/notificationService');
const { sendEmail } = require('../services/emailService');

// @GET /api/admin/dashboard
exports.getDashboard = async (req, res, next) => {
  try {
    const [
      totalUsers, totalEmployers, totalJobSeekers,
      totalJobs, pendingJobs, approvedJobs, rejectedJobs,
      totalApplications, totalInterviews, totalHires,
      totalAIRequests, recentUsers, recentJobs,
    ] = await Promise.all([
      User.countDocuments({ role: { $ne: 'admin' } }),
      User.countDocuments({ role: 'employer' }),
      User.countDocuments({ role: 'jobseeker' }),
      Job.countDocuments(),
      Job.countDocuments({ status: 'pending' }),
      Job.countDocuments({ status: 'approved' }),
      Job.countDocuments({ status: 'rejected' }),
      Application.countDocuments(),
      Interview.countDocuments(),
      Application.countDocuments({ status: 'Hired' }),
      AIRequest.countDocuments(),
      User.find({ role: { $ne: 'admin' } }).sort({ createdAt: -1 }).limit(5).select('fullName email role city createdAt isActive'),
      Job.find({ status: 'pending' }).sort({ createdAt: -1 }).limit(5).populate('company', 'name logo').populate('postedBy', 'fullName'),
    ]);

    // Monthly registrations (last 6 months)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyData = await User.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    return res.status(200).json({
      success: true,
      data: {
        stats: {
          totalUsers, totalEmployers, totalJobSeekers,
          totalJobs, pendingJobs, approvedJobs, rejectedJobs,
          totalApplications, totalInterviews, totalHires, totalAIRequests,
        },
        recentUsers,
        pendingJobs: recentJobs,
        monthlyData,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @GET /api/admin/users
exports.getUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, role, search, status } = req.query;
    const query = {};

    if (role) query.role = role;
    if (status === 'active') query.isActive = true;
    if (status === 'suspended') query.isActive = false;
    if (search) {
      query.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(query)
        .select('-password -refreshTokens')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(parseInt(limit))
        .populate('company', 'name'),
      User.countDocuments(query),
    ]);

    return res.status(200).json({ success: true, data: users, total, pages: Math.ceil(total / limit) });
  } catch (error) {
    next(error);
  }
};

// @PATCH /api/admin/users/:id/suspend
exports.suspendUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    if (user.role === 'admin') return res.status(403).json({ success: false, message: 'Cannot suspend admin.' });

    user.isActive = false;
    user.suspendedAt = new Date();
    user.suspendReason = req.body.reason || 'Violation of platform terms';
    await user.save();

    await sendEmail({
      to: user.email,
      subject: 'Your CareerPilot Account Has Been Suspended',
      template: 'welcome',
      data: { name: user.fullName, role: 'suspended' },
    }).catch(() => {});

    await AdminLog.create({ admin: req.user._id, action: 'user_suspended', targetModel: 'User', targetId: user._id, details: { reason: req.body.reason } });

    return res.status(200).json({ success: true, message: 'User suspended.' });
  } catch (error) {
    next(error);
  }
};

// @PATCH /api/admin/users/:id/activate
exports.activateUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { isActive: true, suspendedAt: null, suspendReason: null }, { new: true });
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    await AdminLog.create({ admin: req.user._id, action: 'user_activated', targetModel: 'User', targetId: user._id });
    return res.status(200).json({ success: true, message: 'User activated.', data: user });
  } catch (error) {
    next(error);
  }
};

// @DELETE /api/admin/users/:id
exports.deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    if (user.role === 'admin') return res.status(403).json({ success: false, message: 'Cannot delete admin.' });

    await User.findByIdAndDelete(req.params.id);
    await AdminLog.create({ admin: req.user._id, action: 'user_deleted', targetModel: 'User', targetId: req.params.id, details: { email: user.email } });

    return res.status(200).json({ success: true, message: 'User deleted.' });
  } catch (error) {
    next(error);
  }
};

// @GET /api/admin/jobs
exports.getAllJobs = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status, search } = req.query;
    const query = {};
    if (status) query.status = status;
    if (search) query.$text = { $search: search };

    const [jobs, total] = await Promise.all([
      Job.find(query)
        .populate('company', 'name logo')
        .populate('postedBy', 'fullName email')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(parseInt(limit)),
      Job.countDocuments(query),
    ]);

    return res.status(200).json({ success: true, data: jobs, total, pages: Math.ceil(total / limit) });
  } catch (error) {
    next(error);
  }
};

// @GET /api/admin/analytics
exports.getAnalytics = async (req, res, next) => {
  try {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    const [
      applicationsByStatus,
      jobsByCategory,
      usersByRegion,
      dailyApplications,
      topCompanies,
    ] = await Promise.all([
      Application.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Job.aggregate([
        { $match: { status: 'approved' } },
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
      User.aggregate([
        { $match: { role: 'jobseeker', region: { $ne: '' } } },
        { $group: { _id: '$region', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Application.aggregate([
        { $match: { createdAt: { $gte: thirtyDaysAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id': 1 } },
      ]),
      Company.aggregate([
        { $lookup: { from: 'jobs', localField: '_id', foreignField: 'company', as: 'jobs' } },
        { $addFields: { jobCount: { $size: '$jobs' } } },
        { $sort: { jobCount: -1 } },
        { $limit: 5 },
        { $project: { name: 1, logo: 1, jobCount: 1, industry: 1 } },
      ]),
    ]);

    return res.status(200).json({
      success: true,
      data: { applicationsByStatus, jobsByCategory, usersByRegion, dailyApplications, topCompanies },
    });
  } catch (error) {
    next(error);
  }
};

// @GET /api/admin/logs
exports.getAdminLogs = async (req, res, next) => {
  try {
    const { page = 1, limit = 50 } = req.query;
    const [logs, total] = await Promise.all([
      AdminLog.find()
        .populate('admin', 'fullName email')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(parseInt(limit)),
      AdminLog.countDocuments(),
    ]);
    return res.status(200).json({ success: true, data: logs, total });
  } catch (error) {
    next(error);
  }
};
