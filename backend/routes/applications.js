const express = require('express');
const router = express.Router();
const {
  applyForJob, getMyApplications, getJobApplications,
  updateApplicationStatus, withdrawApplication,
} = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', protect, authorize('jobseeker'), applyForJob);
router.get('/my', protect, authorize('jobseeker'), getMyApplications);
router.get('/job/:jobId', protect, authorize('employer', 'admin'), getJobApplications);
router.patch('/:id/status', protect, authorize('employer', 'admin'), updateApplicationStatus);
router.patch('/:id/withdraw', protect, authorize('jobseeker'), withdrawApplication);

module.exports = router;
