const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Job title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters'],
  },
  slug: { type: String, unique: true },
  company: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true,
  },
  postedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  category: {
    type: String,
    required: [true, 'Job category is required'],
  },
  description: {
    type: String,
    required: [true, 'Job description is required'],
    maxlength: [10000, 'Description cannot exceed 10000 characters'],
  },
  responsibilities: [{ type: String }],
  requirements: [{ type: String }],
  requiredSkills: [{ type: String }],
  niceToHaveSkills: [{ type: String }],
  experienceLevel: {
    type: String,
    required: true,
    enum: ['Student', 'Internship', 'Entry Level', 'Junior', 'Mid-Level', 'Senior', 'Executive'],
  },
  educationLevel: {
    type: String,
    enum: ['High School', 'Diploma', 'HND', "Bachelor's Degree", "Master's Degree", 'PhD', 'Any'],
    default: 'Any',
  },
  jobType: {
    type: String,
    required: true,
    enum: ['Full-Time', 'Part-Time', 'Contract', 'Internship', 'Freelance', 'Volunteer', 'Temporary'],
  },
  workMode: {
    type: String,
    enum: ['Onsite', 'Remote', 'Hybrid'],
    default: 'Onsite',
  },
  salaryMin: { type: Number, default: 0 },
  salaryMax: { type: Number, default: 0 },
  salaryCurrency: { type: String, default: 'XAF' },
  salaryPeriod: {
    type: String,
    enum: ['Monthly', 'Annual', 'Daily', 'Hourly', 'Project'],
    default: 'Monthly',
  },
  isNegotiable: { type: Boolean, default: false },
  numberOfPositions: { type: Number, default: 1 },
  applicationDeadline: {
    type: Date,
    required: [true, 'Application deadline is required'],
  },
  location: {
    city: { type: String, required: true },
    region: {
      type: String,
      required: true,
      enum: [
        'South West', 'North West', 'Littoral', 'Centre', 'West',
        'East', 'South', 'North', 'Adamawa', 'Far North',
      ],
    },
    address: String,
  },
  benefits: [{ type: String }],
  tags: [{ type: String }],
  status: {
    type: String,
    enum: ['draft', 'pending', 'approved', 'rejected', 'archived', 'closed'],
    default: 'pending',
  },
  adminReview: {
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    reviewedAt: Date,
    notes: String,
    rejectionReason: String,
  },
  publishedAt: Date,
  expiresAt: Date,
  viewCount: { type: Number, default: 0 },
  applicationCount: { type: Number, default: 0 },
  savedCount: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  isFeatured: { type: Boolean, default: false },
  isUrgent: { type: Boolean, default: false },
  applicationsOpen: { type: Boolean, default: true },
  externalApplyUrl: String,
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Text search index
jobSchema.index({
  title: 'text',
  description: 'text',
  requiredSkills: 'text',
  category: 'text',
});
jobSchema.index({ status: 1, isActive: 1 });
jobSchema.index({ 'location.region': 1, 'location.city': 1 });
jobSchema.index({ category: 1 });
jobSchema.index({ jobType: 1 });
jobSchema.index({ experienceLevel: 1 });
jobSchema.index({ company: 1 });
jobSchema.index({ postedBy: 1 });
jobSchema.index({ applicationDeadline: 1 });
jobSchema.index({ publishedAt: -1 });
jobSchema.index({ isFeatured: 1, publishedAt: -1 });

// Virtual: is expired
jobSchema.virtual('isExpired').get(function () {
  return this.applicationDeadline < new Date();
});

// Auto generate slug
jobSchema.pre('save', function (next) {
  if (this.isModified('title')) {
    this.slug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim() + '-' + Date.now().toString().slice(-8);
  }
  if (this.isModified('status') && this.status === 'approved' && !this.publishedAt) {
    this.publishedAt = new Date();
  }
  next();
});

module.exports = mongoose.model('Job', jobSchema);
