// ResumeManager.jsx
import { useState } from 'react';
import { useSelector } from 'react-redux';
import { selectUser } from '../../../store/slices/authSlice';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import { FiUpload, FiDownload, FiTrash2, FiFileText, FiCheck } from 'react-icons/fi';

const ResumeManager = () => {
  const user = useSelector(selectUser);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [resume, setResume] = useState(user?.resume || null);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'].includes(file.type)) {
      toast.error('Please upload a PDF or Word document');
      return;
    }
    if (file.size > 10 * 1024 * 1024) { toast.error('File must be under 10MB'); return; }
    setUploading(true);
    const formData = new FormData();
    formData.append('resume', file);
    try {
      const { data } = await api.post('/uploads/resume', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      setResume(data.data);
      toast.success('Resume uploaded successfully! ✅');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete your current resume?')) return;
    setDeleting(true);
    try {
      await api.delete('/uploads/resume');
      setResume(null);
      toast.success('Resume deleted');
    } catch (_) { toast.error('Failed to delete'); }
    finally { setDeleting(false); }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white">Resume & CV Manager</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Your resume is attached to every job application automatically</p>
      </div>

      {resume?.url ? (
        <div className="card p-6">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-green-50 dark:bg-green-900/20 flex items-center justify-center flex-shrink-0">
              <FiFileText size={24} className="text-green-500" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <FiCheck size={14} className="text-green-500" />
                <span className="text-xs font-semibold text-green-600 dark:text-green-400">Active Resume</span>
              </div>
              <p className="font-medium text-slate-900 dark:text-white truncate">{resume.filename || 'My Resume'}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {resume.size ? `${(resume.size / 1024 / 1024).toFixed(2)} MB` : ''}
                {resume.uploadedAt ? ` · Uploaded ${new Date(resume.uploadedAt).toLocaleDateString('en-GB')}` : ''}
              </p>
            </div>
            <div className="flex gap-2 flex-shrink-0">
              <a href={resume.url} target="_blank" rel="noreferrer" className="p-2.5 rounded-xl bg-primary-50 dark:bg-primary-900/20 text-primary-600 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-900/30 transition-colors" title="Download">
                <FiDownload size={18} />
              </a>
              <button onClick={handleDelete} disabled={deleting} className="p-2.5 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors disabled:opacity-50" title="Delete">
                <FiTrash2 size={18} />
              </button>
            </div>
          </div>

          <div className="mt-5 border-t border-slate-100 dark:border-slate-800 pt-5">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">Replace Resume</p>
            <label className={`flex items-center justify-center gap-2 p-4 border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-xl cursor-pointer hover:border-primary-400 dark:hover:border-primary-600 hover:bg-primary-50/50 dark:hover:bg-primary-900/10 transition-all ${uploading ? 'opacity-50 pointer-events-none' : ''}`}>
              <FiUpload size={18} className="text-slate-400" />
              <span className="text-sm text-slate-500 dark:text-slate-400">{uploading ? 'Uploading...' : 'Click to upload a new file (PDF, DOC, DOCX, max 10MB)'}</span>
              <input type="file" accept=".pdf,.doc,.docx" onChange={handleUpload} className="hidden" />
            </label>
          </div>
        </div>
      ) : (
        <div className="card p-8 text-center">
          <div className="w-20 h-20 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto mb-5">
            <FiFileText size={36} className="text-slate-400" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">No Resume Uploaded</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 max-w-sm mx-auto">
            Upload your CV or resume to start applying for jobs. All common formats are supported.
          </p>
          <label className={`inline-flex items-center gap-2 btn-primary py-3 px-8 text-sm cursor-pointer ${uploading ? 'opacity-60 pointer-events-none' : ''}`}>
            <FiUpload size={16} /> {uploading ? 'Uploading...' : 'Upload Resume'}
            <input type="file" accept=".pdf,.doc,.docx" onChange={handleUpload} className="hidden" />
          </label>
          <p className="text-xs text-slate-400 dark:text-slate-500 mt-3">PDF, DOC, DOCX · Max 10MB</p>
        </div>
      )}

      <div className="card p-6 bg-primary-50 dark:bg-primary-900/10 border-primary-200 dark:border-primary-800/50">
        <h3 className="font-semibold text-slate-900 dark:text-white mb-2">💡 Resume Tips for Cameroon Jobs</h3>
        <ul className="space-y-1.5">
          {[
            'Keep it to 1-2 pages maximum',
            'Include a professional photo (common in Cameroon)',
            'List skills in English and French if you are bilingual',
            'Include your NIC/CNI number or ID details if required by the role',
            'Use our AI Resume Analyzer to optimize your CV',
          ].map((tip) => (
            <li key={tip} className="flex items-start gap-2 text-sm text-slate-600 dark:text-slate-300">
              <span className="text-primary-500 mt-0.5">•</span>{tip}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default ResumeManager;
