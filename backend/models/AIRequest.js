const mongoose = require('mongoose');

const aiRequestSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  type: {
    type: String,
    enum: ['resume_analysis', 'cover_letter', 'interview_prep', 'career_advice', 'job_recommendation'],
    required: true,
  },
  input: { type: mongoose.Schema.Types.Mixed },
  output: { type: mongoose.Schema.Types.Mixed },
  tokensUsed: { type: Number, default: 0 },
  model: { type: String, default: 'gpt-4o-mini' },
  status: { type: String, enum: ['pending', 'completed', 'failed'], default: 'completed' },
  error: String,
  processingTime: Number, // ms
  cost: { type: Number, default: 0 },
}, { timestamps: true });

aiRequestSchema.index({ user: 1, type: 1, createdAt: -1 });
aiRequestSchema.index({ createdAt: -1 });

module.exports = mongoose.model('AIRequest', aiRequestSchema);
