import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { updateProfile, selectUser } from '../../../store/slices/authSlice';
import { CAMEROON_REGIONS, CAMEROON_CITIES, EDUCATION_LEVELS, EXPERIENCE_LEVELS, JOB_INTERESTS } from '../../../utils/constants';
import { FiCamera, FiPlus, FiX, FiLock } from 'react-icons/fi';
import api from '../../../services/api';
import toast from 'react-hot-toast';

const SeekerProfile = () => {
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const [skillInput, setSkillInput] = useState('');
  const [skills, setSkills] = useState(user?.skills || []);
  const [interests, setInterests] = useState(user?.jobInterests || []);
  const [avatarUploading, setAvatarUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

  const { register, handleSubmit, formState: { errors } } = useForm({
    defaultValues: {
      fullName: user?.fullName || '',
      phone: user?.phone || '',
      region: user?.region || '',
      city: user?.city || '',
      educationLevel: user?.educationLevel || '',
      experienceLevel: user?.experienceLevel || '',
      linkedIn: user?.socialLinks?.linkedIn || '',
      portfolio: user?.socialLinks?.portfolio || '',
      bio: user?.bio || '',
    },
  });

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error('Image must be under 5MB'); return; }
    setAvatarUploading(true);
    const formData = new FormData();
    formData.append('avatar', file);
    try {
      await api.post('/uploads/avatar', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      toast.success('Avatar updated!');
      dispatch({ type: 'auth/getMe/pending' });
    } catch (_) { toast.error('Failed to upload avatar'); }
    finally { setAvatarUploading(false); }
  };

  const addSkill = () => {
    const s = skillInput.trim();
    if (s && !skills.includes(s) && skills.length < 30) { setSkills([...skills, s]); setSkillInput(''); }
  };

  const toggleInterest = (interest) => {
    setInterests((prev) => prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]);
  };

  const onSubmit = async (data) => {
    setSaving(true);
    await dispatch(updateProfile({
      ...data,
      skills,
      jobInterests: interests,
      socialLinks: { linkedIn: data.linkedIn, portfolio: data.portfolio },
    }));
    setSaving(false);
  };

  const handlePasswordChange = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) { toast.error('Passwords do not match'); return; }
    if (passwordData.newPassword.length < 8) { toast.error('Password must be at least 8 characters'); return; }
    try {
      await api.put('/users/change-password', { currentPassword: passwordData.currentPassword, newPassword: passwordData.newPassword });
      toast.success('Password changed successfully!');
      setShowPasswordForm(false);
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to change password');
    }
  };

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white">My Profile</h1>
        <div className="flex items-center gap-3 mt-2">
          <div className="flex-1 h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-primary-500 to-secondary-500 rounded-full transition-all duration-500" style={{ width: `${user?.profileCompleteness || 0}%` }} />
          </div>
          <span className="text-sm font-semibold text-primary-500 flex-shrink-0">{user?.profileCompleteness || 0}% Complete</span>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Avatar */}
        <div className="card p-6">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-4">Profile Photo</h2>
          <div className="flex items-center gap-5">
            <div className="relative">
              {user?.avatar ? (
                <img src={user.avatar} alt="" className="w-24 h-24 rounded-2xl object-cover" />
              ) : (
                <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary-500 to-secondary-600 flex items-center justify-center text-3xl font-bold text-white">
                  {user?.fullName?.[0]}
                </div>
              )}
              <label className={`absolute -bottom-2 -right-2 w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center cursor-pointer hover:bg-primary-600 shadow-lg ${avatarUploading ? 'opacity-50 pointer-events-none' : ''}`}>
                <FiCamera size={14} className="text-white" />
                <input type="file" accept="image/*" onChange={handleAvatarChange} disabled={avatarUploading} className="hidden" />
              </label>
            </div>
            <div>
              <p className="font-semibold text-slate-900 dark:text-white">{user?.fullName}</p>
              <p className="text-sm text-slate-500 dark:text-slate-400">{user?.email}</p>
              {avatarUploading && <p className="text-xs text-primary-500 mt-1 animate-pulse">Uploading...</p>}
            </div>
          </div>
        </div>

        {/* Personal Info */}
        <div className="card p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">Personal Information</h2>
          <div>
            <label className="label">Full Name *</label>
            <input className="input-field" {...register('fullName', { required: true })} />
          </div>
          <div>
            <label className="label">Bio</label>
            <textarea rows={3} className="input-field resize-none" placeholder="Tell employers about yourself..." {...register('bio')} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Phone</label>
              <input className="input-field" placeholder="+237 6XX XXX XXX" {...register('phone')} />
            </div>
            <div>
              <label className="label">Region</label>
              <select className="input-field" {...register('region')}>
                <option value="">Select Region</option>
                {CAMEROON_REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">City</label>
              <input className="input-field" list="p-cities" {...register('city')} />
              <datalist id="p-cities">{CAMEROON_CITIES.map((c) => <option key={c} value={c} />)}</datalist>
            </div>
            <div>
              <label className="label">Education Level</label>
              <select className="input-field" {...register('educationLevel')}>
                <option value="">Select</option>
                {EDUCATION_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="label">Experience Level</label>
            <select className="input-field" {...register('experienceLevel')}>
              <option value="">Select</option>
              {EXPERIENCE_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
        </div>

        {/* Skills */}
        <div className="card p-6">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">Skills</h2>
          <div className="flex flex-wrap gap-2 mb-3">
            {skills.map((s) => (
              <span key={s} className="flex items-center gap-1 px-3 py-1 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 text-sm rounded-full border border-primary-200 dark:border-primary-800/30">
                {s}
                <button type="button" onClick={() => setSkills(skills.filter((x) => x !== s))} className="text-primary-400 hover:text-red-500 ml-0.5"><FiX size={12} /></button>
              </span>
            ))}
          </div>
          <div className="flex gap-2">
            <input value={skillInput} onChange={(e) => setSkillInput(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }} className="input-field flex-1 py-2 text-sm" placeholder="Add a skill (press Enter)" />
            <button type="button" onClick={addSkill} className="btn-secondary py-2 px-4 text-sm"><FiPlus size={14} /></button>
          </div>
        </div>

        {/* Interests */}
        <div className="card p-6">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
            Job Interests <span className="text-xs text-slate-400 font-normal">({interests.length} selected)</span>
          </h2>
          <div className="flex flex-wrap gap-2">
            {JOB_INTERESTS.map((interest) => (
              <button key={interest} type="button" onClick={() => toggleInterest(interest)} className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${interests.includes(interest) ? 'bg-primary-500 text-white border-primary-500' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'}`}>
                {interest}
              </button>
            ))}
          </div>
        </div>

        {/* Social Links */}
        <div className="card p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">Social & Portfolio</h2>
          <div>
            <label className="label">LinkedIn Profile</label>
            <input className="input-field" placeholder="https://linkedin.com/in/yourname" {...register('linkedIn')} />
          </div>
          <div>
            <label className="label">Portfolio / GitHub</label>
            <input className="input-field" placeholder="https://github.com/yourname" {...register('portfolio')} />
          </div>
        </div>

        <button type="submit" disabled={saving} className="btn-primary w-full py-3 text-sm disabled:opacity-60">
          {saving ? 'Saving...' : 'Save Profile Changes'}
        </button>
      </form>

      {/* Change Password */}
      <div className="card p-6 mt-6 mb-8">
        <button onClick={() => setShowPasswordForm(!showPasswordForm)} className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
          <FiLock size={16} /> Change Password
        </button>
        {showPasswordForm && (
          <div className="mt-4 space-y-3">
            <input type="password" value={passwordData.currentPassword} onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })} className="input-field" placeholder="Current Password" />
            <input type="password" value={passwordData.newPassword} onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })} className="input-field" placeholder="New Password (min 8 chars)" />
            <input type="password" value={passwordData.confirmPassword} onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })} className="input-field" placeholder="Confirm New Password" />
            <button onClick={handlePasswordChange} className="btn-primary py-2.5 px-6 text-sm">Update Password</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default SeekerProfile;
