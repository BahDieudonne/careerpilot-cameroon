const express = require('express');
const router = express.Router();
const Interview = require('../models/Interview');
const Application = require('../models/Application');
const { protect, authorize } = require('../middleware/auth');
const { createNotification } = require('../services/notificationService');
const { sendEmail } = require('../services/emailService');

// Schedule interview
router.post('/', protect, authorize('employer', 'admin'), async (req, res, next) => {
  try {
    const { applicationId, type, scheduledDate, duration, location, meetingLink, meetingPassword, instructions } = req.body;

    const application = await Application.findById(applicationId)
      .populate('applicant', 'fullName email phone')
      .populate('job', 'title')
      .populate('company', 'name');

    if (!application) return res.status(404).json({ success: false, message: 'Application not found.' });

    const interview = await Interview.create({
      application: applicationId,
      job: application.job._id,
      applicant: application.applicant._id,
      company: application.company._id,
      scheduledBy: req.user._id,
      type,
      scheduledDate: new Date(scheduledDate),
      duration: duration || 60,
      location,
      meetingLink,
      meetingPassword,
      instructions,
    });

    // Update application
    await Application.findByIdAndUpdate(applicationId, {
      status: 'Interview Scheduled',
      interview: interview._id,
      $push: { statusHistory: { status: 'Interview Scheduled', changedBy: req.user._id, note: `${type} interview scheduled` } },
    });

    const date = new Date(scheduledDate);
    const dateStr = date.toLocaleDateString('en-GB', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    const timeStr = date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });

    await createNotification({
      recipient: application.applicant._id,
      type: 'interview_scheduled',
      title: 'Interview Scheduled! 📅',
      message: `Your interview for "${application.job.title}" at ${application.company.name} is scheduled for ${dateStr} at ${timeStr}.`,
      link: `/dashboard/interviews/${interview._id}`,
      priority: 'high',
      data: { interviewId: interview._id },
    });

    await sendEmail({
      to: application.applicant.email,
      subject: `Interview Invitation: ${application.job.title} at ${application.company.name}`,
      template: 'interviewInvitation',
      data: {
        name: application.applicant.fullName,
        jobTitle: application.job.title,
        company: application.company.name,
        date: dateStr,
        time: timeStr,
        type,
        location,
        meetingLink,
        instructions,
      },
    }).catch(() => {});

    return res.status(201).json({ success: true, message: 'Interview scheduled.', data: interview });
  } catch (error) {
    next(error);
  }
});

// Get user's interviews
router.get('/my', protect, async (req, res, next) => {
  try {
    const query = req.user.role === 'jobseeker'
      ? { applicant: req.user._id }
      : { scheduledBy: req.user._id };

    const interviews = await Interview.find(query)
      .populate('job', 'title category')
      .populate('applicant', 'fullName email avatar')
      .populate('company', 'name logo')
      .sort({ scheduledDate: 1 });

    return res.status(200).json({ success: true, data: interviews });
  } catch (error) {
    next(error);
  }
});

// Get single interview
router.get('/:id', protect, async (req, res, next) => {
  try {
    const interview = await Interview.findById(req.params.id)
      .populate('job', 'title category description')
      .populate('applicant', 'fullName email phone avatar skills')
      .populate('company', 'name logo website');

    if (!interview) return res.status(404).json({ success: false, message: 'Interview not found.' });
    return res.status(200).json({ success: true, data: interview });
  } catch (error) {
    next(error);
  }
});

// Update interview
router.patch('/:id', protect, async (req, res, next) => {
  try {
    const interview = await Interview.findByIdAndUpdate(req.params.id, req.body, { new: true });
    return res.status(200).json({ success: true, data: interview });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
