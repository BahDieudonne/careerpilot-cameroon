const Job = require('../models/Job');
const Company = require('../models/Company');
const User = require('../models/User');
const Application = require('../models/Application');
const { createNotification } = require('../services/notificationService');
const { findMatchingUsers, calculateMatchScore } = require('../services/matchingService');
const { sendEmail } = require('../services/emailService');
const AdminLog = require('../models/AdminLog');

// @GET /api/jobs
exports.getJobs = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      q,
      category,
      region,
      city,
      jobType,
      experienceLevel,
      workMode,
      salaryMin,
      salaryMax,
      educationLevel,
      sortBy = 'publishedAt',
      order = 'desc',
      featured,
    } = req.query;

    const query = { status: 'approved', isActive: true, applicationsOpen: true };

    if (q) {
      query.$text = { $search: q };
    }
    if (category) query.category = category;
    if (region) query['location.region'] = region;
    if (city) query['location.city'] = { $regex: city, $options: 'i' };
    if (jobType) query.jobType = { $in: Array.isArray(jobType) ? jobType : [jobType] };
    if (experienceLevel) query.experienceLevel = { $in: Array.isArray(experienceLevel) ? experienceLevel : [experienceLevel] };
    if (workMode) query.workMode = workMode;
    if (educationLevel) query.educationLevel = educationLevel;
    if (salaryMin) query.salaryMin = { $gte: parseInt(salaryMin) };
    if (salaryMax) query.salaryMax = { $lte: parseInt(salaryMax) };
    if (featured === 'true') query.isFeatured = true;

    // Exclude expired jobs
    query.applicationDeadline = { $gte: new Date() };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sortOptions = {};
    if (q) sortOptions.score = { $meta: 'textScore' };
    sortOptions[sortBy] = order === 'desc' ? -1 : 1;
    if (sortBy !== 'isFeatured') sortOptions.isFeatured = -1;

    const [jobs, total] = await Promise.all([
      Job.find(query)
        .populate('company', 'name logo industry city region isVerified')
        .sort(sortOptions)
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      Job.countDocuments(query),
    ]);

    return res.status(200).json({
      success: true,
      count: jobs.length,
      total,
      pages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      data: jobs,
    });
  } catch (error) {
    next(error);
  }
};

// @GET /api/jobs/:id
exports.getJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('company', 'name logo industry website description city region contactEmail contactPhone isVerified size')
      .populate('postedBy', 'fullName avatar');

    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }

    if (job.status !== 'approved' && (!req.user || (req.user.role !== 'admin' && req.user._id.toString() !== job.postedBy._id.toString()))) {
      return res.status(404).json({ success: false, message: 'Job not found.' });
    }

    // Increment view count
    await Job.findByIdAndUpdate(req.params.id, { $inc: { viewCount: 1 } });

    // Check if user already applied
    let hasApplied = false;
    let isSaved = false;
    if (req.user) {
      const application = await Application.findOne({ job: job._id, applicant: req.user._id });
      hasApplied = !!application;
      isSaved = req.user.savedJobs?.includes(job._id.toString());
    }

    return res.status(200).json({
      success: true,
      data: { ...job.toObject(), hasApplied, isSaved },
    });
  } catch (error) {
    next(error);
  }
};

// @POST /api/jobs - Employer creates job (status = pending)
exports.createJob = async (req, res, next) => {
  try {
    const company = await Company.findOne({ owner: req.user._id });
    if (!company) {
      return res.status(400).json({ success: false, message: 'Complete your company profile first.' });
    }

    const jobData = {
      ...req.body,
      postedBy: req.user._id,
      company: company._id,
      status: 'pending', // ALWAYS pending on creation
    };

    const job = await Job.create(jobData);

    // Notify admin about pending job
    const admins = await User.find({ role: 'admin', isActive: true }).select('_id');
    for (const admin of admins) {
      await createNotification({
        recipient: admin._id,
        type: 'system',
        title: 'New Job Awaiting Approval',
        message: `"${job.title}" from ${company.name} is pending review.`,
        link: `/admin/jobs/${job._id}`,
        priority: 'high',
      });
    }

    return res.status(201).json({
      success: true,
      message: 'Job submitted for admin review. It will be published once approved.',
      data: job,
    });
  } catch (error) {
    next(error);
  }
};

// @PUT /api/jobs/:id - Employer edits job
exports.updateJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found.' });

    if (req.user.role !== 'admin' && job.postedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    // If employer edits, reset to pending
    const updates = { ...req.body };
    if (req.user.role !== 'admin') {
      updates.status = 'pending';
      updates.publishedAt = undefined;
    }

    const updated = await Job.findByIdAndUpdate(req.params.id, updates, { new: true, runValidators: true });
    return res.status(200).json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

// @DELETE /api/jobs/:id
exports.deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found.' });

    if (req.user.role !== 'admin' && job.postedBy.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized.' });
    }

    await Job.findByIdAndDelete(req.params.id);
    return res.status(200).json({ success: true, message: 'Job deleted.' });
  } catch (error) {
    next(error);
  }
};

// @PATCH /api/jobs/:id/approve - Admin only
exports.approveJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id).populate('company postedBy');
    if (!job) return res.status(404).json({ success: false, message: 'Job not found.' });

    job.status = 'approved';
    job.publishedAt = new Date();
    job.applicationsOpen = true;
    job.adminReview = {
      reviewedBy: req.user._id,
      reviewedAt: new Date(),
      notes: req.body.notes || '',
    };
    await job.save();

    // Notify employer
    await createNotification({
      recipient: job.postedBy._id,
      type: 'job_approved',
      title: 'Job Approved & Published! 🎉',
      message: `Your job "${job.title}" has been approved and is now live.`,
      link: `/jobs/${job._id}`,
    });

    await sendEmail({
      to: job.postedBy.email,
      subject: `Your job "${job.title}" is now live! ✅`,
      template: 'jobApproved',
      data: { name: job.postedBy.fullName, jobTitle: job.title, jobId: job._id },
    }).catch(() => {});

    // Log admin action
    await AdminLog.create({
      admin: req.user._id,
      action: 'job_approved',
      targetModel: 'Job',
      targetId: job._id,
      details: { jobTitle: job.title, company: job.company?.name },
    });

    // Trigger smart job matching in background
    findMatchingUsers(job).then(async (matchedUsers) => {
      for (const { user, score } of matchedUsers) {
        await createNotification({
          recipient: user._id,
          type: 'job_match',
          title: `New Job Match: ${job.title}`,
          message: `A new job matching your profile (${score}% match) was just posted by ${job.company?.name}.`,
          link: `/jobs/${job._id}`,
          data: { jobId: job._id, matchScore: score },
          priority: score >= 80 ? 'high' : 'medium',
        });

        if (user.notificationPreferences?.email && user.notificationPreferences?.jobAlerts) {
          await sendEmail({
            to: user.email,
            subject: `${score}% Match: ${job.title} at ${job.company?.name}`,
            template: 'jobMatch',
            data: { name: user.fullName, job, matchScore: score },
          }).catch(() => {});
        }
      }
    }).catch(() => {});

    return res.status(200).json({ success: true, message: 'Job approved and published.', data: job });
  } catch (error) {
    next(error);
  }
};

// @PATCH /api/jobs/:id/reject - Admin only
exports.rejectJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id).populate('postedBy');
    if (!job) return res.status(404).json({ success: false, message: 'Job not found.' });

    const { reason } = req.body;
    job.status = 'rejected';
    job.adminReview = {
      reviewedBy: req.user._id,
      reviewedAt: new Date(),
      rejectionReason: reason || 'Does not meet platform guidelines.',
    };
    await job.save();

    await createNotification({
      recipient: job.postedBy._id,
      type: 'job_rejected',
      title: 'Job Not Approved',
      message: `Your job "${job.title}" was not approved. Reason: ${reason || 'Does not meet platform guidelines.'}`,
      link: `/employer/jobs/${job._id}`,
      priority: 'high',
    });

    await sendEmail({
      to: job.postedBy.email,
      subject: `Update on your job: "${job.title}"`,
      template: 'jobRejected',
      data: { name: job.postedBy.fullName, jobTitle: job.title, reason },
    }).catch(() => {});

    await AdminLog.create({
      admin: req.user._id,
      action: 'job_rejected',
      targetModel: 'Job',
      targetId: job._id,
      details: { jobTitle: job.title, reason },
    });

    return res.status(200).json({ success: true, message: 'Job rejected.', data: job });
  } catch (error) {
    next(error);
  }
};

// @GET /api/jobs/employer/my-jobs
exports.getEmployerJobs = async (req, res, next) => {
  try {
    const company = await Company.findOne({ owner: req.user._id });
    if (!company) return res.status(200).json({ success: true, data: [] });

    const { status, page = 1, limit = 20 } = req.query;
    const query = { company: company._id };
    if (status) query.status = status;

    const [jobs, total] = await Promise.all([
      Job.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(parseInt(limit))
        .populate('company', 'name logo'),
      Job.countDocuments(query),
    ]);

    return res.status(200).json({ success: true, data: jobs, total, pages: Math.ceil(total / limit) });
  } catch (error) {
    next(error);
  }
};

// @PATCH /api/jobs/:id/save - Job Seeker
exports.saveJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found.' });

    const user = await User.findById(req.user._id);
    const idx = user.savedJobs.indexOf(req.params.id);

    let saved;
    if (idx === -1) {
      user.savedJobs.push(req.params.id);
      await Job.findByIdAndUpdate(req.params.id, { $inc: { savedCount: 1 } });
      saved = true;
    } else {
      user.savedJobs.splice(idx, 1);
      await Job.findByIdAndUpdate(req.params.id, { $inc: { savedCount: -1 } });
      saved = false;
    }
    await user.save();

    return res.status(200).json({ success: true, saved, message: saved ? 'Job saved.' : 'Job unsaved.' });
  } catch (error) {
    next(error);
  }
};

// @GET /api/jobs/saved
exports.getSavedJobs = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'savedJobs',
      populate: { path: 'company', select: 'name logo city region' },
    });
    return res.status(200).json({ success: true, data: user.savedJobs });
  } catch (error) {
    next(error);
  }
};

// @GET /api/jobs/recommended
exports.getRecommendedJobs = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    const query = {
      status: 'approved',
      isActive: true,
      applicationsOpen: true,
      applicationDeadline: { $gte: new Date() },
    };

    const orConditions = [];
    if (user.jobInterests?.length > 0) {
      orConditions.push({ category: { $in: user.jobInterests } });
    }
    if (user.skills?.length > 0) {
      orConditions.push({ requiredSkills: { $in: user.skills } });
    }
    if (user.experienceLevel) {
      orConditions.push({ experienceLevel: user.experienceLevel });
    }
    if (user.region) {
      orConditions.push({ 'location.region': user.region });
    }

    if (orConditions.length > 0) query.$or = orConditions;

    const jobs = await Job.find(query)
      .populate('company', 'name logo city region isVerified')
      .sort({ publishedAt: -1 })
      .limit(20)
      .lean();

    // Calculate match scores
    const scoredJobs = jobs.map((job) => ({
      ...job,
      matchScore: calculateMatchScore(user, job),
    })).sort((a, b) => b.matchScore - a.matchScore);

    return res.status(200).json({ success: true, data: scoredJobs });
  } catch (error) {
    next(error);
  }
};
