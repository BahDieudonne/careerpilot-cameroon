const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: [true, 'Full name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters'],
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [8, 'Password must be at least 8 characters'],
    select: false,
  },
  phone: {
    type: String,
    trim: true,
  },
  role: {
    type: String,
    enum: ['jobseeker', 'employer', 'admin'],
    default: 'jobseeker',
  },
  avatar: {
    type: String,
    default: '',
  },
  avatarPublicId: String,
  city: {
    type: String,
    trim: true,
  },
  region: {
    type: String,
    enum: [
      'South West', 'North West', 'Littoral', 'Centre', 'West',
      'East', 'South', 'North', 'Adamawa', 'Far North', ''
    ],
    default: '',
  },
  educationLevel: {
    type: String,
    enum: ['High School', 'Diploma', 'HND', "Bachelor's Degree", "Master's Degree", 'PhD', ''],
    default: '',
  },
  experienceLevel: {
    type: String,
    enum: ['Student', 'Internship', 'Entry Level', 'Junior', 'Mid-Level', 'Senior', 'Executive', ''],
    default: '',
  },
  jobInterests: [{
    type: String,
    enum: [
      'Software Engineering', 'Web Development', 'Mobile Development', 'DevOps',
      'Data Science', 'AI Engineering', 'Cybersecurity', 'UI/UX Design',
      'Graphic Design', 'Digital Marketing', 'Sales', 'Accounting', 'Finance',
      'Banking', 'Human Resources', 'Customer Service', 'Education', 'Healthcare',
      'Agriculture', 'Logistics', 'Construction', 'Telecommunications', 'Government',
      'NGOs', 'Legal', 'Hospitality', 'Manufacturing', 'Engineering', 'Transportation',
      'Retail', 'Energy', 'Media', 'Journalism', 'Administration', 'Procurement',
      'Customer Support', 'Other',
    ],
  }],
  skills: [{ type: String, trim: true }],
  bio: { type: String, maxlength: 500 },
  resume: {
    url: String,
    publicId: String,
    filename: String,
    uploadedAt: Date,
  },
  savedJobs: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Job' }],
  preferredLocations: [{ type: String }],
  preferredJobTypes: [{
    type: String,
    enum: ['Full-Time', 'Part-Time', 'Contract', 'Internship', 'Freelance', 'Volunteer', 'Temporary'],
  }],
  isActive: { type: Boolean, default: true },
  isEmailVerified: { type: Boolean, default: false },
  emailVerificationToken: String,
  emailVerificationExpires: Date,
  passwordResetToken: String,
  passwordResetExpires: Date,
  refreshTokens: [String],
  lastLogin: Date,
  loginCount: { type: Number, default: 0 },
  language: { type: String, enum: ['en', 'fr'], default: 'en' },
  notificationPreferences: {
    email: { type: Boolean, default: true },
    sms: { type: Boolean, default: false },
    push: { type: Boolean, default: true },
    jobAlerts: { type: Boolean, default: true },
    applicationUpdates: { type: Boolean, default: true },
    interviewReminders: { type: Boolean, default: true },
  },
  profileCompleteness: { type: Number, default: 0 },
  company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company' },
  // Admin fields
  suspendedAt: Date,
  suspendReason: String,
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Index for search performance
userSchema.index({ email: 1 });
userSchema.index({ role: 1 });
userSchema.index({ region: 1, city: 1 });
userSchema.index({ jobInterests: 1 });
userSchema.index({ skills: 1 });
userSchema.index({ experienceLevel: 1 });
userSchema.index({ isActive: 1 });

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Calculate profile completeness
userSchema.pre('save', function (next) {
  let score = 0;
  if (this.fullName) score += 15;
  if (this.email) score += 10;
  if (this.phone) score += 10;
  if (this.city && this.region) score += 10;
  if (this.educationLevel) score += 10;
  if (this.experienceLevel) score += 10;
  if (this.jobInterests?.length > 0) score += 10;
  if (this.skills?.length > 0) score += 10;
  if (this.bio) score += 10;
  if (this.resume?.url) score += 15;
  this.profileCompleteness = Math.min(score, 100);
  next();
});

// Compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Remove sensitive data from output
userSchema.methods.toPublicJSON = function () {
  const user = this.toObject();
  delete user.password;
  delete user.refreshTokens;
  delete user.emailVerificationToken;
  delete user.passwordResetToken;
  return user;
};

const User = mongoose.model('User', userSchema);
module.exports = User;
