const express = require('express');
const router = express.Router();
const {
  getDashboard, getUsers, suspendUser, activateUser, deleteUser,
  getAllJobs, getAnalytics, getAdminLogs,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));

router.get('/dashboard', getDashboard);
router.get('/users', getUsers);
router.patch('/users/:id/suspend', suspendUser);
router.patch('/users/:id/activate', activateUser);
router.delete('/users/:id', deleteUser);
router.get('/jobs', getAllJobs);
router.get('/analytics', getAnalytics);
router.get('/logs', getAdminLogs);

module.exports = router;
