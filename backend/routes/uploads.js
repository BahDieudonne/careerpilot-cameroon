const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { uploadMiddleware, uploadToCloudinary, deleteFromCloudinary } = require('../services/uploadService');
const User = require('../models/User');
const Company = require('../models/Company');

// Upload resume/CV
router.post('/resume', protect, uploadMiddleware('resume', 5).single('resume'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded.' });

    const user = await User.findById(req.user._id);

    // Delete old resume from Cloudinary
    if (user.resume?.publicId) {
      await deleteFromCloudinary(user.resume.publicId, 'raw');
    }

    const result = await uploadToCloudinary(req.file.buffer, {
      folder: 'careerpilot/resumes',
      public_id: `resume_${req.user._id}_${Date.now()}`,
      resource_type: 'raw',
      format: req.file.mimetype === 'application/pdf' ? 'pdf' : 'docx',
    });

    user.resume = {
      url: result.secure_url,
      publicId: result.public_id,
      filename: req.file.originalname,
      uploadedAt: new Date(),
    };
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Resume uploaded successfully.',
      data: { url: result.secure_url, filename: req.file.originalname },
    });
  } catch (error) {
    next(error);
  }
});

// Delete resume
router.delete('/resume', protect, async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (user.resume?.publicId) {
      await deleteFromCloudinary(user.resume.publicId, 'raw');
    }
    user.resume = undefined;
    await user.save();
    return res.status(200).json({ success: true, message: 'Resume deleted.' });
  } catch (error) {
    next(error);
  }
});

// Upload avatar
router.post('/avatar', protect, uploadMiddleware('image', 2).single('avatar'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No image uploaded.' });

    const user = await User.findById(req.user._id);
    if (user.avatarPublicId) {
      await deleteFromCloudinary(user.avatarPublicId, 'image');
    }

    const result = await uploadToCloudinary(req.file.buffer, {
      folder: 'careerpilot/avatars',
      public_id: `avatar_${req.user._id}`,
      resource_type: 'image',
      transformation: [{ width: 300, height: 300, crop: 'fill', gravity: 'face' }],
    });

    await User.findByIdAndUpdate(req.user._id, { avatar: result.secure_url, avatarPublicId: result.public_id });

    return res.status(200).json({ success: true, data: { url: result.secure_url } });
  } catch (error) {
    next(error);
  }
});

// Upload company logo
router.post('/company-logo', protect, uploadMiddleware('image', 2).single('logo'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No image uploaded.' });

    const company = await Company.findOne({ owner: req.user._id });
    if (!company) return res.status(404).json({ success: false, message: 'Company not found.' });

    if (company.logo?.publicId) {
      await deleteFromCloudinary(company.logo.publicId, 'image');
    }

    const result = await uploadToCloudinary(req.file.buffer, {
      folder: 'careerpilot/logos',
      public_id: `logo_${company._id}`,
      resource_type: 'image',
      transformation: [{ width: 200, height: 200, crop: 'fill' }],
    });

    company.logo = { url: result.secure_url, publicId: result.public_id };
    await company.save();

    return res.status(200).json({ success: true, data: { url: result.secure_url } });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
