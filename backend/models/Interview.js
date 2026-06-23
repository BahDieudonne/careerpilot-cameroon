const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema({
  application: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Application',
    required: true,
  },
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
  scheduledBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  type: {
    type: String,
    enum: ['Phone', 'Video', 'In-Person', 'Technical', 'Panel', 'Group'],
    required: true,
  },
  scheduledDate: { type: Date, required: true },
  duration: { type: Number, default: 60 }, // minutes
  location: String,
  meetingLink: String,
  meetingPassword: String,
  status: {
    type: String,
    enum: ['Scheduled', 'Confirmed', 'Rescheduled', 'Completed', 'Cancelled', 'No-Show'],
    default: 'Scheduled',
  },
  instructions: { type: String, maxlength: 1000 },
  notes: { type: String, maxlength: 2000 },
  feedback: {
    rating: { type: Number, min: 1, max: 5 },
    strengths: String,
    weaknesses: String,
    recommendation: {
      type: String,
      enum: ['Hire', 'Strong Hire', 'No Hire', 'Maybe', 'Next Round'],
    },
    notes: String,
    submittedAt: Date,
  },
  reminderSent: { type: Boolean, default: false },
  reminderSentAt: Date,
  confirmedAt: Date,
  cancelledAt: Date,
  cancelReason: String,
}, {
  timestamps: true,
});

interviewSchema.index({ applicant: 1, scheduledDate: 1 });
interviewSchema.index({ company: 1, scheduledDate: 1 });
interviewSchema.index({ application: 1 });
interviewSchema.index({ status: 1, scheduledDate: 1 });

module.exports = mongoose.model('Interview', interviewSchema);
