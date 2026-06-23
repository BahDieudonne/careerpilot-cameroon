const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect } = require('../middleware/auth');

// Update profile
router.put('/profile', protect, async (req, res, next) => {
  try {
    const allowedFields = [
      'fullName', 'phone', 'city', 'region', 'educationLevel', 'experienceLevel',
      'jobInterests', 'skills', 'bio', 'preferredLocations', 'preferredJobTypes',
      'notificationPreferences', 'language',
    ];
    const updates = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true })
      .select('-password -refreshTokens')
      .populate('company');

    return res.status(200).json({ success: true, message: 'Profile updated.', data: user });
  } catch (error) {
    next(error);
  }
});

// Change password
router.patch('/change-password', protect, async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) return res.status(400).json({ success: false, message: 'Current password is incorrect.' });

    user.password = newPassword;
    user.refreshTokens = [];
    await user.save();

    return res.status(200).json({ success: true, message: 'Password changed successfully. Please login again.' });
  } catch (error) {
    next(error);
  }
});

// Get public profile
router.get('/:id/public', async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)
      .select('fullName avatar city region educationLevel experienceLevel skills bio jobInterests')
      .lean();
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    return res.status(200).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
});

// Dashboard stats for job seeker
router.get('/dashboard/stats', protect, async (req, res, next) => {
  try {
    const Application = require('../models/Application');

    const [stats, recentApplications] = await Promise.all([
      Application.aggregate([
        { $match: { applicant: req.user._id } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Application.find({ applicant: req.user._id })
        .populate('job', 'title category location jobType')
        .populate('company', 'name logo')
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    const user = await User.findById(req.user._id).select('savedJobs profileCompleteness');
    const statsMap = {};
    stats.forEach(({ _id, count }) => { statsMap[_id] = count; });

    return res.status(200).json({
      success: true,
      data: {
        totalApplications: stats.reduce((a, b) => a + b.count, 0),
        interviews: (statsMap['Interview Scheduled'] || 0) + (statsMap['Interview Completed'] || 0),
        offers: statsMap['Offered'] || 0,
        hired: statsMap['Hired'] || 0,
        rejected: statsMap['Rejected'] || 0,
        shortlisted: statsMap['Shortlisted'] || 0,
        savedJobs: user.savedJobs?.length || 0,
        profileCompleteness: user.profileCompleteness || 0,
        statusBreakdown: statsMap,
        recentApplications,
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
