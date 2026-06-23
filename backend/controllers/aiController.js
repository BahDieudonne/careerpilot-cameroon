const OpenAI = require('openai');
const AIRequest = require('../models/AIRequest');
const User = require('../models/User');
const Job = require('../models/Job');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const logAIRequest = async (userId, type, input, output, tokensUsed, processingTime) => {
  try {
    await AIRequest.create({ user: userId, type, input, output, tokensUsed, processingTime });
  } catch (_) {}
};

// @POST /api/ai/analyze-resume
exports.analyzeResume = async (req, res, next) => {
  const startTime = Date.now();
  try {
    const { resumeText, jobDescription } = req.body;
    if (!resumeText) return res.status(400).json({ success: false, message: 'Resume text is required.' });

    const prompt = `You are an expert ATS (Applicant Tracking System) resume analyzer and career coach.

Analyze the following resume${jobDescription ? ' against the provided job description' : ''} and provide detailed feedback.

RESUME:
${resumeText}

${jobDescription ? `JOB DESCRIPTION:\n${jobDescription}` : ''}

Provide a comprehensive analysis in JSON format:
{
  "overallScore": <number 0-100>,
  "atsScore": <number 0-100>,
  "sections": {
    "contact": {"score": <0-100>, "feedback": "<string>"},
    "summary": {"score": <0-100>, "feedback": "<string>"},
    "experience": {"score": <0-100>, "feedback": "<string>"},
    "education": {"score": <0-100>, "feedback": "<string>"},
    "skills": {"score": <0-100>, "feedback": "<string>"}
  },
  "strengths": ["<strength1>", "<strength2>", "<strength3>"],
  "improvements": ["<improvement1>", "<improvement2>", "<improvement3>"],
  "missingKeywords": ["<keyword1>", "<keyword2>"],
  "recommendedSkills": ["<skill1>", "<skill2>"],
  "atsOptimizationTips": ["<tip1>", "<tip2>", "<tip3>"],
  "industryInsights": "<string>",
  "summary": "<overall summary in 2-3 sentences>"
}`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
      max_tokens: 1500,
      response_format: { type: 'json_object' },
    });

    const result = JSON.parse(response.choices[0].message.content);
    const tokensUsed = response.usage?.total_tokens || 0;
    const processingTime = Date.now() - startTime;

    await logAIRequest(req.user._id, 'resume_analysis', { resumeLength: resumeText.length }, result, tokensUsed, processingTime);

    return res.status(200).json({ success: true, data: result });
  } catch (error) {
    if (error?.error?.type === 'insufficient_quota') {
      return res.status(503).json({ success: false, message: 'AI service temporarily unavailable. Please try again later.' });
    }
    next(error);
  }
};

// @POST /api/ai/generate-cover-letter
exports.generateCoverLetter = async (req, res, next) => {
  const startTime = Date.now();
  try {
    const { jobTitle, companyName, jobDescription, userSkills, experienceLevel, userName } = req.body;

    if (!jobTitle || !companyName) {
      return res.status(400).json({ success: false, message: 'Job title and company name are required.' });
    }

    const user = await User.findById(req.user._id);
    const name = userName || user.fullName;
    const skills = userSkills || user.skills?.join(', ') || '';

    const prompt = `You are an expert career coach specializing in the Cameroon job market. 
Write a compelling, professional cover letter for the following position.

Candidate: ${name}
Position: ${jobTitle}
Company: ${companyName}
Experience Level: ${experienceLevel || user.experienceLevel || 'Mid-Level'}
Key Skills: ${skills}
${jobDescription ? `\nJob Description:\n${jobDescription}` : ''}

Write a professional cover letter that:
1. Opens with a strong, engaging hook
2. Highlights relevant skills and experience
3. Shows enthusiasm for the specific role and company
4. Demonstrates knowledge of the Cameroon job market where relevant
5. Closes with a confident call to action
6. Is between 300-400 words
7. Is professional, authentic, and tailored to the position
8. Uses formal business English appropriate for Cameroon

Return the cover letter as plain text, ready to use.`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 800,
    });

    const coverLetter = response.choices[0].message.content.trim();
    const tokensUsed = response.usage?.total_tokens || 0;

    await logAIRequest(req.user._id, 'cover_letter', { jobTitle, companyName }, { coverLetter }, tokensUsed, Date.now() - startTime);

    return res.status(200).json({ success: true, data: { coverLetter } });
  } catch (error) {
    next(error);
  }
};

// @POST /api/ai/interview-prep
exports.interviewPrep = async (req, res, next) => {
  const startTime = Date.now();
  try {
    const { jobTitle, jobDescription, experienceLevel } = req.body;
    if (!jobTitle) return res.status(400).json({ success: false, message: 'Job title is required.' });

    const user = await User.findById(req.user._id);

    const prompt = `You are an expert interview coach familiar with the Cameroon job market and corporate culture.
Generate comprehensive interview preparation materials for:

Position: ${jobTitle}
Experience Level: ${experienceLevel || user.experienceLevel || 'Mid-Level'}
${jobDescription ? `Job Description: ${jobDescription}` : ''}

Provide interview preparation in JSON format:
{
  "technicalQuestions": [
    {"question": "<question>", "starAnswer": "<STAR format answer>", "tips": "<tip>"}
  ],
  "behavioralQuestions": [
    {"question": "<question>", "starAnswer": "<STAR format answer>", "tips": "<tip>"}
  ],
  "hrQuestions": [
    {"question": "<question>", "suggestedAnswer": "<answer>", "tips": "<tip>"}
  ],
  "questionsToAsk": ["<question to ask interviewer>"],
  "preparationTips": ["<tip1>", "<tip2>"],
  "bodyLanguageTips": ["<tip1>", "<tip2>"],
  "commonMistakes": ["<mistake1>", "<mistake2>"],
  "salaryNegotiationTips": ["<tip1>", "<tip2>"]
}

Include 3 questions each for technical, behavioral, and HR categories. Tailor to Cameroon's professional culture.`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.5,
      max_tokens: 2000,
      response_format: { type: 'json_object' },
    });

    const result = JSON.parse(response.choices[0].message.content);
    await logAIRequest(req.user._id, 'interview_prep', { jobTitle }, result, response.usage?.total_tokens || 0, Date.now() - startTime);

    return res.status(200).json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
};

// @POST /api/ai/career-advice
exports.careerAdvice = async (req, res, next) => {
  const startTime = Date.now();
  try {
    const { message, conversationHistory = [] } = req.body;
    if (!message) return res.status(400).json({ success: false, message: 'Message is required.' });

    const user = await User.findById(req.user._id);

    const systemPrompt = `You are CareerPilot AI, an expert career advisor specializing in the Cameroon job market.
You help professionals navigate their careers in Cameroon across all industries.

User Profile:
- Name: ${user.fullName}
- Location: ${user.city || ''}, ${user.region || ''}, Cameroon
- Education: ${user.educationLevel || 'Not specified'}
- Experience Level: ${user.experienceLevel || 'Not specified'}
- Interests: ${user.jobInterests?.join(', ') || 'Not specified'}
- Skills: ${user.skills?.join(', ') || 'Not specified'}

Provide personalized, actionable career advice. Be knowledgeable about:
- Cameroon's major industries (oil & gas, agriculture, telecommunications, banking, NGOs)
- Key employers in Cameroon (MTN, Orange, SCB Cameroun, TOTAL, SNH, etc.)
- Professional certifications valued in Cameroon
- Local labor laws and employment norms
- Salary expectations in XAF (CFA Francs)
- Study opportunities (universities in Cameroon, scholarships)
- Remote work trends in Central Africa

Be concise, practical, and encouraging. Respond in the same language the user writes in (English or French).`;

    const messages = [
      { role: 'system', content: systemPrompt },
      ...conversationHistory.slice(-10).map((m) => ({ role: m.role, content: m.content })),
      { role: 'user', content: message },
    ];

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages,
      temperature: 0.7,
      max_tokens: 600,
    });

    const reply = response.choices[0].message.content;
    await logAIRequest(req.user._id, 'career_advice', { message }, { reply }, response.usage?.total_tokens || 0, Date.now() - startTime);

    return res.status(200).json({ success: true, data: { reply, tokensUsed: response.usage?.total_tokens } });
  } catch (error) {
    next(error);
  }
};

// @GET /api/ai/job-recommendations
exports.getAIJobRecommendations = async (req, res, next) => {
  const startTime = Date.now();
  try {
    const user = await User.findById(req.user._id);

    const recentJobs = await Job.find({ status: 'approved', isActive: true, applicationDeadline: { $gte: new Date() } })
      .select('title category requiredSkills experienceLevel location jobType salaryMin salaryMax')
      .sort({ publishedAt: -1 })
      .limit(50)
      .lean();

    if (recentJobs.length === 0) {
      return res.status(200).json({ success: true, data: { recommendations: [], message: 'No jobs available currently.' } });
    }

    const prompt = `You are a job recommendation AI for CareerPilot Cameroon.
    
User Profile:
- Skills: ${user.skills?.join(', ') || 'Not specified'}
- Interests: ${user.jobInterests?.join(', ') || 'Not specified'}
- Experience: ${user.experienceLevel || 'Not specified'}
- Education: ${user.educationLevel || 'Not specified'}
- Location: ${user.city || ''}, ${user.region || ''}, Cameroon

Available Jobs (JSON):
${JSON.stringify(recentJobs.slice(0, 20), null, 2)}

For each job, calculate a match score (0-100) based on:
- Skills alignment (40%)
- Interest/category match (30%)
- Experience level match (20%)
- Location preference (10%)

Return top 10 job recommendations in JSON:
{
  "recommendations": [
    {
      "jobId": "<_id>",
      "matchScore": <number>,
      "reasons": ["<reason1>", "<reason2>"]
    }
  ]
}`;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.2,
      max_tokens: 1000,
      response_format: { type: 'json_object' },
    });

    const result = JSON.parse(response.choices[0].message.content);

    // Fetch full job details for recommendations
    const recommendedJobIds = result.recommendations?.map((r) => r.jobId) || [];
    const fullJobs = await Job.find({ _id: { $in: recommendedJobIds } })
      .populate('company', 'name logo city region isVerified')
      .lean();

    const enriched = result.recommendations?.map((rec) => ({
      ...fullJobs.find((j) => j._id.toString() === rec.jobId),
      matchScore: rec.matchScore,
      matchReasons: rec.reasons,
    })).filter(Boolean);

    await logAIRequest(req.user._id, 'job_recommendation', {}, { count: enriched?.length }, response.usage?.total_tokens || 0, Date.now() - startTime);

    return res.status(200).json({ success: true, data: { recommendations: enriched || [] } });
  } catch (error) {
    next(error);
  }
};
