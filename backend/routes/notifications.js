// routes/notifications.js
const express = require('express');
const router = express.Router();
const Notification = require('../models/Notification');
const { protect } = require('../middleware/auth');
const { markNotificationsRead, getUnreadCount } = require('../services/notificationService');

router.use(protect);

router.get('/', async (req, res, next) => {
  try {
    const { page = 1, limit = 20, unreadOnly } = req.query;
    const query = { recipient: req.user._id };
    if (unreadOnly === 'true') query.isRead = false;

    const [notifications, total, unread] = await Promise.all([
      Notification.find(query).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(parseInt(limit)),
      Notification.countDocuments(query),
      getUnreadCount(req.user._id),
    ]);

    return res.status(200).json({ success: true, data: notifications, total, unreadCount: unread });
  } catch (e) { next(e); }
});

router.patch('/mark-read', async (req, res, next) => {
  try {
    await markNotificationsRead(req.user._id, req.body.ids);
    return res.status(200).json({ success: true, message: 'Notifications marked as read.' });
  } catch (e) { next(e); }
});

router.patch('/mark-all-read', async (req, res, next) => {
  try {
    await markNotificationsRead(req.user._id);
    return res.status(200).json({ success: true });
  } catch (e) { next(e); }
});

router.get('/unread-count', async (req, res, next) => {
  try {
    const count = await getUnreadCount(req.user._id);
    return res.status(200).json({ success: true, count });
  } catch (e) { next(e); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    await Notification.findOneAndDelete({ _id: req.params.id, recipient: req.user._id });
    return res.status(200).json({ success: true });
  } catch (e) { next(e); }
});

module.exports = router;
