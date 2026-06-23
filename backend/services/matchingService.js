const User = require('../models/User');

/**
 * Calculate match score between a user and a job (0-100)
 */
const calculateMatchScore = (user, job) => {
  let score = 0;
  let maxScore = 0;

  // Skills match (35 points)
  const jobSkills = (job.requiredSkills || []).map((s) => s.toLowerCase());
  const userSkills = (user.skills || []).map((s) => s.toLowerCase());
  if (jobSkills.length > 0) {
    maxScore += 35;
    const matchedSkills = userSkills.filter((s) => jobSkills.some((js) => js.includes(s) || s.includes(js)));
    score += Math.min(35, (matchedSkills.length / jobSkills.length) * 35);
  }

  // Category / interests match (25 points)
  const userInterests = (user.jobInterests || []).map((i) => i.toLowerCase());
  const jobCategory = (job.category || '').toLowerCase();
  maxScore += 25;
  if (userInterests.some((i) => jobCategory.includes(i) || i.includes(jobCategory))) {
    score += 25;
  } else if (userInterests.some((i) => jobCategory.split(' ').some((w) => i.includes(w)))) {
    score += 12;
  }

  // Experience level match (20 points)
  const expLevels = ['Student', 'Internship', 'Entry Level', 'Junior', 'Mid-Level', 'Senior', 'Executive'];
  const userExpIdx = expLevels.indexOf(user.experienceLevel);
  const jobExpIdx = expLevels.indexOf(job.experienceLevel);
  maxScore += 20;
  if (user.experienceLevel && job.experienceLevel) {
    if (userExpIdx === jobExpIdx) score += 20;
    else if (Math.abs(userExpIdx - jobExpIdx) === 1) score += 12;
    else if (Math.abs(userExpIdx - jobExpIdx) === 2) score += 5;
  }

  // Location match (10 points)
  maxScore += 10;
  if (user.region && job.location?.region && user.region === job.location.region) {
    score += 10;
    if (user.city && job.location?.city && user.city.toLowerCase() === job.location.city.toLowerCase()) {
      score += 5; // bonus
    }
  } else if (job.workMode === 'Remote') {
    score += 8;
  }

  // Education level match (10 points)
  const eduLevels = ['High School', 'Diploma', 'HND', "Bachelor's Degree", "Master's Degree", 'PhD'];
  const userEduIdx = eduLevels.indexOf(user.educationLevel);
  const jobEduIdx = eduLevels.indexOf(job.educationLevel);
  maxScore += 10;
  if (job.educationLevel === 'Any') {
    score += 10;
  } else if (user.educationLevel && job.educationLevel) {
    if (userEduIdx >= jobEduIdx) score += 10;
    else if (userEduIdx === jobEduIdx - 1) score += 5;
  }

  const finalScore = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;
  return Math.min(100, finalScore);
};

/**
 * Find users that match a newly approved job
 */
const findMatchingUsers = async (job, minScore = 40) => {
  const orConditions = [];

  if (job.requiredSkills?.length > 0) {
    orConditions.push({ skills: { $in: job.requiredSkills } });
  }
  if (job.category) {
    orConditions.push({ jobInterests: job.category });
  }
  if (job.location?.region) {
    orConditions.push({ region: job.location.region });
  }

  const query = {
    role: 'jobseeker',
    isActive: true,
    'notificationPreferences.jobAlerts': { $ne: false },
  };
  if (orConditions.length > 0) query.$or = orConditions;

  const users = await User.find(query)
    .select('fullName email phone skills jobInterests experienceLevel educationLevel region city notificationPreferences')
    .limit(500)
    .lean();

  const matchedUsers = users
    .map((user) => ({ user, score: calculateMatchScore(user, job) }))
    .filter(({ score }) => score >= minScore)
    .sort((a, b) => b.score - a.score)
    .slice(0, 200); // Max 200 notifications per job

  return matchedUsers;
};

module.exports = { calculateMatchScore, findMatchingUsers };
