const Notification = require('../models/Notification');

const createNotification = async (data) => {
  try {
    const notification = await Notification.create({
      recipient: data.recipient,
      type: data.type,
      title: data.title,
      message: data.message,
      data: data.data || {},
      link: data.link || '',
      priority: data.priority || 'medium',
      channels: {
        inApp: true,
        email: data.sendEmail || false,
        sms: data.sendSms || false,
      },
    });

    // Emit socket event if io is available
    try {
      const { getIO } = require('../utils/socket');
      const io = getIO();
      if (io) {
        io.to(`user_${data.recipient}`).emit('notification', {
          _id: notification._id,
          type: notification.type,
          title: notification.title,
          message: notification.message,
          link: notification.link,
          data: notification.data,
          priority: notification.priority,
          isRead: false,
          createdAt: notification.createdAt,
        });
      }
    } catch (_) {}

    return notification;
  } catch (error) {
    console.error('Notification creation error:', error.message);
    return null;
  }
};

const markNotificationsRead = async (userId, notificationIds) => {
  const query = { recipient: userId, isRead: false };
  if (notificationIds?.length) query._id = { $in: notificationIds };

  return await Notification.updateMany(query, { isRead: true, readAt: new Date() });
};

const getUnreadCount = async (userId) => {
  return await Notification.countDocuments({ recipient: userId, isRead: false });
};

module.exports = { createNotification, markNotificationsRead, getUnreadCount };
