const express = require('express');
const router = express.Router();
const {
  analyzeResume, generateCoverLetter, interviewPrep,
  careerAdvice, getAIJobRecommendations,
} = require('../controllers/aiController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.post('/analyze-resume', analyzeResume);
router.post('/generate-cover-letter', generateCoverLetter);
router.post('/interview-prep', interviewPrep);
router.post('/career-advice', careerAdvice);
router.get('/job-recommendations', getAIJobRecommendations);

module.exports = router;
