const mongoose = require('mongoose');

const adminLogSchema = new mongoose.Schema({
  admin: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  action: {
    type: String,
    required: true,
    enum: [
      'user_created', 'user_updated', 'user_deleted', 'user_suspended', 'user_activated',
      'job_approved', 'job_rejected', 'job_deleted', 'job_edited',
      'company_verified', 'company_suspended',
      'application_moderated',
      'system_settings_updated',
      'notification_sent',
      'content_moderated',
    ],
  },
  targetModel: { type: String, enum: ['User', 'Job', 'Application', 'Company', 'Notification', 'System'] },
  targetId: mongoose.Schema.Types.ObjectId,
  details: { type: mongoose.Schema.Types.Mixed },
  ipAddress: String,
  userAgent: String,
}, { timestamps: true });

adminLogSchema.index({ admin: 1, createdAt: -1 });
adminLogSchema.index({ action: 1, createdAt: -1 });
adminLogSchema.index({ targetModel: 1, targetId: 1 });

module.exports = mongoose.model('AdminLog', adminLogSchema);
