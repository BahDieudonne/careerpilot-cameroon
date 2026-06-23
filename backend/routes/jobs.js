const express = require('express');
const router = express.Router();
const {
  getJobs, getJob, createJob, updateJob, deleteJob,
  approveJob, rejectJob, getEmployerJobs, saveJob, getSavedJobs,
  getRecommendedJobs,
} = require('../controllers/jobController');
const { protect, authorize, optionalAuth } = require('../middleware/auth');

router.get('/', optionalAuth, getJobs);
router.get('/saved', protect, authorize('jobseeker'), getSavedJobs);
router.get('/recommended', protect, authorize('jobseeker'), getRecommendedJobs);
router.get('/employer/my-jobs', protect, authorize('employer'), getEmployerJobs);
router.get('/:id', optionalAuth, getJob);

router.post('/', protect, authorize('employer'), createJob);
router.put('/:id', protect, authorize('employer', 'admin'), updateJob);
router.delete('/:id', protect, authorize('employer', 'admin'), deleteJob);

router.patch('/:id/approve', protect, authorize('admin'), approveJob);
router.patch('/:id/reject', protect, authorize('admin'), rejectJob);
router.patch('/:id/save', protect, authorize('jobseeker'), saveJob);

module.exports = router;
