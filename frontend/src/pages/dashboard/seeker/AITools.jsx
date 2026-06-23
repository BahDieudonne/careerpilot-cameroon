import { useState, useRef } from 'react';
import { useSelector } from 'react-redux';
import { selectUser } from '../../../store/slices/authSlice';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import { FiUpload, FiSend, FiDownload, FiCopy, FiRefreshCw } from 'react-icons/fi';
import { HiSparkles, HiCpuChip, HiDocument, HiChatBubbleLeftRight, HiBriefcase } from 'react-icons/hi2';

const TABS = [
  { id: 'resume', label: 'Resume Analyzer', icon: HiDocument },
  { id: 'coverletter', label: 'Cover Letter', icon: HiDocument },
  { id: 'interview', label: 'Interview Coach', icon: HiBriefcase },
  { id: 'career', label: 'Career Assistant', icon: HiChatBubbleLeftRight },
];

const ScoreCircle = ({ score }) => {
  const color = score >= 80 ? '#22c55e' : score >= 60 ? '#f59e0b' : '#ef4444';
  return (
    <div className="relative w-24 h-24 flex-shrink-0">
      <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
        <circle cx="50" cy="50" r="40" fill="none" stroke="#e2e8f0" strokeWidth="8" />
        <circle cx="50" cy="50" r="40" fill="none" stroke={color} strokeWidth="8"
          strokeDasharray={`${score * 2.51} 251`} strokeLinecap="round" className="transition-all duration-1000" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold" style={{ color }}>{score}</span>
        <span className="text-xs text-slate-500">/100</span>
      </div>
    </div>
  );
};

const AITools = () => {
  const user = useSelector(selectUser);
  const [activeTab, setActiveTab] = useState('resume');
  const [loading, setLoading] = useState(false);
  const [resumeText, setResumeText] = useState('');
  const [resumeAnalysis, setResumeAnalysis] = useState(null);
  const [jobDesc, setJobDesc] = useState('');
  // Cover Letter
  const [clForm, setClForm] = useState({ jobTitle: '', companyName: '', jobDescription: '' });
  const [coverLetter, setCoverLetter] = useState('');
  // Interview
  const [interviewForm, setInterviewForm] = useState({ jobTitle: '', jobDescription: '' });
  const [interviewData, setInterviewData] = useState(null);
  // Career Chat
  const [chatHistory, setChatHistory] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const chatEndRef = useRef(null);

  const analyzeResume = async () => {
    if (!resumeText.trim()) { toast.error('Please paste your resume text'); return; }
    setLoading(true);
    setResumeAnalysis(null);
    try {
      const { data } = await api.post('/ai/analyze-resume', { resumeText, jobDescription: jobDesc });
      setResumeAnalysis(data.data);
      toast.success('Resume analyzed! ✨');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Analysis failed');
    } finally {
      setLoading(false);
    }
  };

  const generateCoverLetter = async () => {
    if (!clForm.jobTitle || !clForm.companyName) { toast.error('Job title and company are required'); return; }
    setLoading(true);
    try {
      const { data } = await api.post('/ai/generate-cover-letter', { ...clForm, userSkills: user?.skills?.join(', ') });
      setCoverLetter(data.data.coverLetter);
      toast.success('Cover letter generated! ✨');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Generation failed');
    } finally {
      setLoading(false);
    }
  };

  const prepareInterview = async () => {
    if (!interviewForm.jobTitle) { toast.error('Job title is required'); return; }
    setLoading(true);
    setInterviewData(null);
    try {
      const { data } = await api.post('/ai/interview-prep', interviewForm);
      setInterviewData(data.data);
      toast.success('Interview prep ready! 🎯');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Prep failed');
    } finally {
      setLoading(false);
    }
  };

  const sendChat = async () => {
    if (!chatInput.trim()) return;
    const userMsg = { role: 'user', content: chatInput };
    const newHistory = [...chatHistory, userMsg];
    setChatHistory(newHistory);
    setChatInput('');
    setLoading(true);
    try {
      const { data } = await api.post('/ai/career-advice', { message: chatInput, conversationHistory: chatHistory });
      setChatHistory([...newHistory, { role: 'assistant', content: data.data.reply }]);
      setTimeout(() => chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100);
    } catch (error) {
      toast.error('AI response failed');
    } finally {
      setLoading(false);
    }
  };

  const copyText = (text) => { navigator.clipboard.writeText(text); toast.success('Copied!'); };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-600 flex items-center justify-center">
          <HiSparkles className="text-white" size={20} />
        </div>
        <div>
          <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white">AI Career Tools</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Powered by GPT-4o-mini · Built for Cameroon professionals</p>
        </div>
      </div>

      {/* Tab Nav */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${
              activeTab === id
                ? 'bg-gradient-to-r from-primary-500 to-secondary-600 text-white shadow-md'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 hover:border-primary-300 dark:hover:border-primary-700'
            }`}
          >
            <Icon size={16} />{label}
          </button>
        ))}
      </div>

      {/* Resume Analyzer */}
      {activeTab === 'resume' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card p-6 space-y-4">
            <h3 className="font-semibold text-slate-900 dark:text-white">Paste Your Resume</h3>
            <textarea
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              rows={10}
              className="input-field resize-none text-sm font-mono"
              placeholder="Paste the text content of your resume here..."
            />
            <div>
              <label className="label text-xs">Optional: Job Description (for targeted analysis)</label>
              <textarea
                value={jobDesc}
                onChange={(e) => setJobDesc(e.target.value)}
                rows={3}
                className="input-field resize-none text-sm"
                placeholder="Paste job description to get tailored feedback..."
              />
            </div>
            <button onClick={analyzeResume} disabled={loading} className="btn-primary w-full py-3 text-sm disabled:opacity-60 flex items-center justify-center gap-2">
              <HiSparkles size={16} className={loading ? 'animate-spin' : ''} />
              {loading ? 'Analyzing...' : 'Analyze Resume with AI'}
            </button>
          </div>

          {resumeAnalysis && (
            <div className="card p-6 space-y-5">
              <div className="flex items-center gap-4">
                <ScoreCircle score={resumeAnalysis.overallScore} />
                <div>
                  <h3 className="font-bold text-lg text-slate-900 dark:text-white">Resume Score</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400">ATS Score: <strong>{resumeAnalysis.atsScore}/100</strong></p>
                  <p className="text-xs text-slate-400 mt-1">{resumeAnalysis.summary}</p>
                </div>
              </div>

              {resumeAnalysis.strengths?.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-green-600 dark:text-green-400 mb-2">✅ Strengths</h4>
                  <ul className="space-y-1">{resumeAnalysis.strengths.map((s, i) => <li key={i} className="text-xs text-slate-600 dark:text-slate-300 flex gap-2"><span className="text-green-500 mt-0.5">•</span>{s}</li>)}</ul>
                </div>
              )}

              {resumeAnalysis.improvements?.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-orange-600 dark:text-orange-400 mb-2">⚡ Improvements</h4>
                  <ul className="space-y-1">{resumeAnalysis.improvements.map((s, i) => <li key={i} className="text-xs text-slate-600 dark:text-slate-300 flex gap-2"><span className="text-orange-400 mt-0.5">•</span>{s}</li>)}</ul>
                </div>
              )}

              {resumeAnalysis.missingKeywords?.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-red-600 dark:text-red-400 mb-2">🔑 Missing Keywords</h4>
                  <div className="flex flex-wrap gap-1.5">{resumeAnalysis.missingKeywords.map((k) => <span key={k} className="text-xs bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 px-2 py-0.5 rounded">{k}</span>)}</div>
                </div>
              )}

              {resumeAnalysis.atsOptimizationTips?.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-primary-600 dark:text-primary-400 mb-2">🎯 ATS Tips</h4>
                  <ul className="space-y-1">{resumeAnalysis.atsOptimizationTips.map((t, i) => <li key={i} className="text-xs text-slate-600 dark:text-slate-300 flex gap-2"><span className="text-primary-400 mt-0.5">•</span>{t}</li>)}</ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Cover Letter Generator */}
      {activeTab === 'coverletter' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card p-6 space-y-4">
            <h3 className="font-semibold text-slate-900 dark:text-white">Generate Cover Letter</h3>
            <div>
              <label className="label">Job Title *</label>
              <input className="input-field" placeholder="e.g. Software Engineer" value={clForm.jobTitle} onChange={(e) => setClForm({ ...clForm, jobTitle: e.target.value })} />
            </div>
            <div>
              <label className="label">Company Name *</label>
              <input className="input-field" placeholder="e.g. MTN Cameroon" value={clForm.companyName} onChange={(e) => setClForm({ ...clForm, companyName: e.target.value })} />
            </div>
            <div>
              <label className="label">Job Description (Optional)</label>
              <textarea rows={5} className="input-field resize-none text-sm" placeholder="Paste the job description for a tailored cover letter..." value={clForm.jobDescription} onChange={(e) => setClForm({ ...clForm, jobDescription: e.target.value })} />
            </div>
            <button onClick={generateCoverLetter} disabled={loading} className="btn-primary w-full py-3 text-sm disabled:opacity-60 flex items-center justify-center gap-2">
              <HiSparkles size={16} className={loading ? 'animate-spin' : ''} />
              {loading ? 'Generating...' : 'Generate with AI'}
            </button>
          </div>

          {coverLetter && (
            <div className="card p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-slate-900 dark:text-white">Your Cover Letter</h3>
                <div className="flex gap-2">
                  <button onClick={() => copyText(coverLetter)} className="btn-secondary py-1.5 px-3 text-xs flex items-center gap-1"><FiCopy size={12} /> Copy</button>
                  <button onClick={generateCoverLetter} className="btn-secondary py-1.5 px-3 text-xs flex items-center gap-1"><FiRefreshCw size={12} /> Regenerate</button>
                </div>
              </div>
              <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-4">
                <pre className="whitespace-pre-wrap text-sm text-slate-700 dark:text-slate-300 font-sans leading-relaxed">{coverLetter}</pre>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Interview Coach */}
      {activeTab === 'interview' && (
        <div className="space-y-6">
          <div className="card p-6">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Interview Preparation</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="label">Job Title *</label>
                <input className="input-field" placeholder="e.g. Accountant" value={interviewForm.jobTitle} onChange={(e) => setInterviewForm({ ...interviewForm, jobTitle: e.target.value })} />
              </div>
              <div>
                <label className="label">Job Description (Optional)</label>
                <input className="input-field" placeholder="Brief description..." value={interviewForm.jobDescription} onChange={(e) => setInterviewForm({ ...interviewForm, jobDescription: e.target.value })} />
              </div>
            </div>
            <button onClick={prepareInterview} disabled={loading} className="btn-primary py-3 px-6 text-sm disabled:opacity-60 flex items-center gap-2">
              <HiSparkles size={16} className={loading ? 'animate-spin' : ''} />
              {loading ? 'Preparing...' : 'Generate Interview Questions'}
            </button>
          </div>

          {interviewData && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[
                { title: '💻 Technical Questions', questions: interviewData.technicalQuestions, color: 'border-blue-200 dark:border-blue-800' },
                { title: '🧠 Behavioral Questions', questions: interviewData.behavioralQuestions, color: 'border-purple-200 dark:border-purple-800' },
                { title: '👔 HR Questions', questions: interviewData.hrQuestions, color: 'border-green-200 dark:border-green-800', isHR: true },
              ].map(({ title, questions, color, isHR }) => questions?.length > 0 && (
                <div key={title} className={`card p-5 border-l-4 ${color}`}>
                  <h4 className="font-semibold text-slate-900 dark:text-white mb-4">{title}</h4>
                  <div className="space-y-4">
                    {questions.map((q, i) => (
                      <div key={i} className="border border-slate-100 dark:border-slate-800 rounded-xl p-4">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white mb-2">Q: {q.question}</p>
                        <div className="bg-slate-50 dark:bg-slate-800 rounded-lg p-3 mt-2">
                          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{isHR ? q.suggestedAnswer : q.starAnswer}</p>
                        </div>
                        {q.tips && <p className="text-xs text-primary-600 dark:text-primary-400 mt-2 font-medium">💡 {q.tips}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              {interviewData.preparationTips?.length > 0 && (
                <div className="card p-5 md:col-span-2">
                  <h4 className="font-semibold text-slate-900 dark:text-white mb-3">📝 Preparation Tips</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {interviewData.preparationTips.map((tip, i) => <div key={i} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300"><span className="text-primary-500 mt-0.5">✓</span>{tip}</div>)}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Career Assistant Chat */}
      {activeTab === 'career' && (
        <div className="card flex flex-col" style={{ height: '600px' }}>
          <div className="p-4 border-b border-slate-200 dark:border-slate-800">
            <h3 className="font-semibold text-slate-900 dark:text-white">AI Career Assistant</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">Ask about career paths, salaries, skills, and opportunities in Cameroon</p>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {chatHistory.length === 0 && (
              <div className="text-center py-8">
                <div className="text-4xl mb-3">🤖</div>
                <p className="text-slate-500 dark:text-slate-400 text-sm mb-4">Hi! I'm your AI career advisor. Ask me anything about:</p>
                <div className="flex flex-wrap gap-2 justify-center">
                  {['Career switching in Cameroon', 'Salary expectations in XAF', 'Top skills to learn', 'How to negotiate offers', 'Remote work opportunities'].map((q) => (
                    <button key={q} onClick={() => { setChatInput(q); }} className="text-xs px-3 py-1.5 bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 rounded-full border border-primary-200 dark:border-primary-800">
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {chatHistory.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-primary-500 text-white rounded-br-none'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 rounded-bl-none'
                }`}>
                  {msg.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-slate-100 dark:bg-slate-800 px-4 py-3 rounded-2xl rounded-bl-none">
                  <div className="flex gap-1">{[0,1,2].map((i) => <div key={i} className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: `${i*0.15}s` }} />)}</div>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
          <div className="p-4 border-t border-slate-200 dark:border-slate-800">
            <div className="flex gap-2">
              <input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendChat()}
                placeholder="Ask about your career in Cameroon..."
                className="input-field flex-1 py-2.5 text-sm"
              />
              <button onClick={sendChat} disabled={loading || !chatInput.trim()} className="btn-primary px-4 py-2.5 disabled:opacity-50">
                <FiSend size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AITools;
