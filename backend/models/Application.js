const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  job: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: true,
  },
  applicant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true,
  },
  status: {
    type: String,
    enum: [
      'Applied',
      'Under Review',
      'Shortlisted',
      'Interview Scheduled',
      'Interview Completed',
      'Offered',
      'Hired',
      'Rejected',
      'Withdrawn',
    ],
    default: 'Applied',
  },
  resume: {
    url: { type: String, required: true },
    publicId: String,
    filename: String,
  },
  coverLetter: {
    type: String,
    maxlength: [3000, 'Cover letter cannot exceed 3000 characters'],
  },
  coverLetterFile: {
    url: String,
    publicId: String,
    filename: String,
  },
  isAICoverLetter: { type: Boolean, default: false },
  matchScore: { type: Number, default: 0, min: 0, max: 100 },
  notes: [
    {
      text: String,
      addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      addedAt: { type: Date, default: Date.now },
    },
  ],
  statusHistory: [
    {
      status: String,
      changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
      changedAt: { type: Date, default: Date.now },
      note: String,
    },
  ],
  interview: { type: mongoose.Schema.Types.ObjectId, ref: 'Interview' },
  isRead: { type: Boolean, default: false },
  readAt: Date,
  withdrawnAt: Date,
  withdrawnReason: String,
  rejectedAt: Date,
  rejectedReason: String,
  hiredAt: Date,
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

applicationSchema.index({ job: 1, applicant: 1 }, { unique: true });
applicationSchema.index({ applicant: 1, status: 1 });
applicationSchema.index({ company: 1, status: 1 });
applicationSchema.index({ job: 1, status: 1 });
applicationSchema.index({ createdAt: -1 });
applicationSchema.index({ matchScore: -1 });

module.exports = mongoose.model('Application', applicationSchema);
