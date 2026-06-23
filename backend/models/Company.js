const mongoose = require('mongoose');

const companySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Company name is required'],
    trim: true,
    maxlength: [150, 'Company name cannot exceed 150 characters'],
  },
  slug: { type: String, unique: true, lowercase: true },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  logo: {
    url: { type: String, default: '' },
    publicId: String,
  },
  coverImage: {
    url: String,
    publicId: String,
  },
  industry: {
    type: String,
    required: [true, 'Industry is required'],
  },
  website: { type: String, trim: true },
  description: {
    type: String,
    required: [true, 'Company description is required'],
    maxlength: [2000, 'Description cannot exceed 2000 characters'],
  },
  address: { type: String, trim: true },
  region: {
    type: String,
    enum: [
      'South West', 'North West', 'Littoral', 'Centre', 'West',
      'East', 'South', 'North', 'Adamawa', 'Far North',
    ],
  },
  city: { type: String, trim: true },
  contactEmail: { type: String, lowercase: true, trim: true },
  contactPhone: { type: String, trim: true },
  size: {
    type: String,
    enum: ['1-10', '11-50', '51-200', '201-500', '500-1000', '1000+'],
  },
  foundedYear: Number,
  socialLinks: {
    linkedin: String,
    twitter: String,
    facebook: String,
    instagram: String,
  },
  isVerified: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  jobCount: { type: Number, default: 0 },
  hireCount: { type: Number, default: 0 },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  reviewCount: { type: Number, default: 0 },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

companySchema.index({ name: 'text', description: 'text' });
companySchema.index({ industry: 1 });
companySchema.index({ region: 1, city: 1 });
companySchema.index({ owner: 1 });
companySchema.index({ isActive: 1, isVerified: 1 });

// Auto generate slug
companySchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = this.name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim() + '-' + Date.now().toString().slice(-6);
  }
  next();
});

module.exports = mongoose.model('Company', companySchema);
