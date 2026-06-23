const Application = require('../models/Application');
const Job = require('../models/Job');
const User = require('../models/User');
const Interview = require('../models/Interview');
const { createNotification } = require('../services/notificationService');
const { sendEmail } = require('../services/emailService');
const { calculateMatchScore } = require('../services/matchingService');

// @POST /api/applications
exports.applyForJob = async (req, res, next) => {
  try {
    const { jobId, coverLetter, isAICoverLetter } = req.body;

    const job = await Job.findById(jobId).populate('company');
    if (!job) return res.status(404).json({ success: false, message: 'Job not found.' });
    if (job.status !== 'approved') return res.status(400).json({ success: false, message: 'This job is not accepting applications.' });
    if (job.applicationDeadline < new Date()) return res.status(400).json({ success: false, message: 'Application deadline has passed.' });
    if (!job.applicationsOpen) return res.status(400).json({ success: false, message: 'Applications are closed.' });

    // Check existing application
    const existing = await Application.findOne({ job: jobId, applicant: req.user._id });
    if (existing) return res.status(409).json({ success: false, message: 'You have already applied for this job.' });

    // Check user has resume
    const user = await User.findById(req.user._id);
    if (!user.resume?.url && !req.body.resumeUrl) {
      return res.status(400).json({ success: false, message: 'Please upload your CV/Resume before applying.' });
    }

    const matchScore = calculateMatchScore(user, job);

    const application = await Application.create({
      job: jobId,
      applicant: req.user._id,
      company: job.company._id,
      coverLetter,
      isAICoverLetter: isAICoverLetter || false,
      resume: {
        url: req.body.resumeUrl || user.resume.url,
        publicId: user.resume?.publicId,
        filename: user.resume?.filename,
      },
      matchScore,
      statusHistory: [{ status: 'Applied', changedBy: req.user._id, note: 'Application submitted' }],
    });

    // Increment job application count
    await Job.findByIdAndUpdate(jobId, { $inc: { applicationCount: 1 } });

    // Notify employer
    await createNotification({
      recipient: job.postedBy,
      type: 'new_applicant',
      title: 'New Application Received',
      message: `${user.fullName} applied for "${job.title}"`,
      link: `/employer/applications/${application._id}`,
      data: { jobId: job._id, applicationId: application._id },
    });

    // Confirm to applicant
    await createNotification({
      recipient: req.user._id,
      type: 'application_submitted',
      title: 'Application Submitted! ✅',
      message: `You've successfully applied for "${job.title}" at ${job.company.name}. Good luck!`,
      link: `/dashboard/applications/${application._id}`,
    });

    await sendEmail({
      to: user.email,
      subject: `Application Submitted: ${job.title} at ${job.company.name}`,
      template: 'applicationConfirmation',
      data: { name: user.fullName, jobTitle: job.title, company: job.company.name, deadline: job.applicationDeadline },
    }).catch(() => {});

    const populatedApp = await Application.findById(application._id)
      .populate('job', 'title category company location jobType')
      .populate('company', 'name logo');

    return res.status(201).json({
      success: true,
      message: 'Application submitted successfully!',
      data: populatedApp,
    });
  } catch (error) {
    next(error);
  }
};

// @GET /api/applications/my
exports.getMyApplications = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = { applicant: req.user._id };
    if (status) query.status = status;

    const [applications, total] = await Promise.all([
      Application.find(query)
        .populate('job', 'title category location jobType salaryMin salaryMax applicationDeadline status')
        .populate('company', 'name logo city region')
        .populate('interview')
        .sort({ createdAt: -1 })
        .skip((page - 1) * parseInt(limit))
        .limit(parseInt(limit))
        .lean(),
      Application.countDocuments(query),
    ]);

    return res.status(200).json({ success: true, data: applications, total, pages: Math.ceil(total / limit) });
  } catch (error) {
    next(error);
  }
};

// @GET /api/applications/job/:jobId - Employer views applicants
exports.getJobApplications = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found.' });

    const { status, page = 1, limit = 20, sortBy = 'matchScore', order = 'desc' } = req.query;
    const query = { job: jobId };
    if (status) query.status = status;

    const sortOptions = {};
    sortOptions[sortBy] = order === 'desc' ? -1 : 1;

    const [applications, total] = await Promise.all([
      Application.find(query)
        .populate('applicant', 'fullName email phone city region avatar skills educationLevel experienceLevel resume bio')
        .sort(sortOptions)
        .skip((page - 1) * parseInt(limit))
        .limit(parseInt(limit)),
      Application.countDocuments(query),
    ]);

    // Mark as read
    await Application.updateMany({ job: jobId, isRead: false }, { isRead: true, readAt: new Date() });

    return res.status(200).json({ success: true, data: applications, total, pages: Math.ceil(total / limit) });
  } catch (error) {
    next(error);
  }
};

// @PATCH /api/applications/:id/status - Employer updates status
exports.updateApplicationStatus = async (req, res, next) => {
  try {
    const { status, note, rejectionReason } = req.body;

    const application = await Application.findById(req.params.id)
      .populate('applicant', 'fullName email notificationPreferences')
      .populate('job', 'title');

    if (!application) return res.status(404).json({ success: false, message: 'Application not found.' });

    const oldStatus = application.status;
    application.status = status;
    application.statusHistory.push({
      status,
      changedBy: req.user._id,
      changedAt: new Date(),
      note,
    });

    if (status === 'Rejected') {
      application.rejectedAt = new Date();
      application.rejectedReason = rejectionReason;
    }
    if (status === 'Hired') {
      application.hiredAt = new Date();
    }

    await application.save();

    // Notify applicant
    const statusMessages = {
      'Under Review': 'Your application is being reviewed.',
      'Shortlisted': '🎉 Great news! You\'ve been shortlisted.',
      'Interview Scheduled': '📅 An interview has been scheduled.',
      'Interview Completed': 'Your interview has been completed.',
      'Offered': '🎊 You\'ve received a job offer!',
      'Hired': '🚀 Congratulations! You\'ve been hired!',
      'Rejected': 'Unfortunately, your application was not selected this time.',
    };

    await createNotification({
      recipient: application.applicant._id,
      type: 'application_status_update',
      title: `Application Update: ${application.job.title}`,
      message: statusMessages[status] || `Your application status changed to: ${status}`,
      link: `/dashboard/applications/${application._id}`,
      data: { applicationId: application._id, status, oldStatus },
      priority: ['Shortlisted', 'Offered', 'Hired'].includes(status) ? 'high' : 'medium',
    });

    if (application.applicant.notificationPreferences?.email) {
      await sendEmail({
        to: application.applicant.email,
        subject: `Application Update - ${application.job.title}`,
        template: 'applicationUpdate',
        data: {
          name: application.applicant.fullName,
          jobTitle: application.job.title,
          status,
          message: statusMessages[status],
          note,
        },
      }).catch(() => {});
    }

    return res.status(200).json({ success: true, message: 'Status updated.', data: application });
  } catch (error) {
    next(error);
  }
};

// @PATCH /api/applications/:id/withdraw - Job seeker
exports.withdrawApplication = async (req, res, next) => {
  try {
    const application = await Application.findById(req.params.id);
    if (!application) return res.status(404).json({ success: false, message: 'Application not found.' });
    if (application.applicant.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }
    if (['Hired', 'Withdrawn', 'Rejected'].includes(application.status)) {
      return res.status(400).json({ success: false, message: `Cannot withdraw a ${application.status.toLowerCase()} application.` });
    }

    application.status = 'Withdrawn';
    application.withdrawnAt = new Date();
    application.withdrawnReason = req.body.reason;
    application.statusHistory.push({ status: 'Withdrawn', changedBy: req.user._id, note: req.body.reason });
    await application.save();

    return res.status(200).json({ success: true, message: 'Application withdrawn.', data: application });
  } catch (error) {
    next(error);
  }
};
