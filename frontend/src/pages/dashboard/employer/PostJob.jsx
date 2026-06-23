import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import {
  CAMEROON_REGIONS, CAMEROON_CITIES, JOB_CATEGORIES, JOB_TYPES,
  EXPERIENCE_LEVELS, EDUCATION_LEVELS, SALARY_PERIODS, JOB_INTERESTS,
} from '../../../utils/constants';
import { FiPlus, FiX, FiInfo } from 'react-icons/fi';
import { HiSparkles } from 'react-icons/hi2';

const PostJob = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [loading, setLoading] = useState(false);
  const [skillInput, setSkillInput] = useState('');
  const [skills, setSkills] = useState([]);
  const [benefits, setBenefits] = useState([]);
  const [benefitInput, setBenefitInput] = useState('');
  const [responsibilities, setResponsibilities] = useState(['']);
  const [requirements, setRequirements] = useState(['']);
  const [savingDraft, setSavingDraft] = useState(false);

  const { register, handleSubmit, watch, setValue, reset, control, formState: { errors } } = useForm({
    defaultValues: {
      jobType: 'Full-Time',
      workMode: 'Onsite',
      experienceLevel: 'Mid-Level',
      educationLevel: "Bachelor's Degree",
      salaryCurrency: 'XAF',
      salaryPeriod: 'Monthly',
      isNegotiable: false,
      isUrgent: false,
      isFeatured: false,
      numberOfPositions: 1,
    },
  });

  const isNegotiable = watch('isNegotiable');

  useEffect(() => {
    if (isEdit) {
      api.get(`/jobs/${id}`).then(({ data }) => {
        const job = data.data;
        reset({
          title: job.title,
          category: job.category,
          jobType: job.jobType,
          workMode: job.workMode,
          experienceLevel: job.experienceLevel,
          educationLevel: job.educationLevel,
          description: job.description,
          region: job.location?.region,
          city: job.location?.city,
          salaryMin: job.salaryMin,
          salaryMax: job.salaryMax,
          salaryCurrency: job.salaryCurrency || 'XAF',
          salaryPeriod: job.salaryPeriod,
          isNegotiable: job.isNegotiable,
          isUrgent: job.isUrgent,
          isFeatured: job.isFeatured,
          numberOfPositions: job.numberOfPositions,
          applicationDeadline: job.applicationDeadline?.split('T')[0],
        });
        setSkills(job.requiredSkills || []);
        setBenefits(job.benefits || []);
        setResponsibilities(job.responsibilities?.length ? job.responsibilities : ['']);
        setRequirements(job.qualifications?.length ? job.qualifications : ['']);
      });
    }
  }, [id]);

  const addSkill = () => {
    const trimmed = skillInput.trim();
    if (trimmed && !skills.includes(trimmed) && skills.length < 20) {
      setSkills([...skills, trimmed]);
      setSkillInput('');
    }
  };

  const addBenefit = () => {
    const trimmed = benefitInput.trim();
    if (trimmed && !benefits.includes(trimmed)) {
      setBenefits([...benefits, trimmed]);
      setBenefitInput('');
    }
  };

  const updateListItem = (list, setList, index, value) => {
    const updated = [...list];
    updated[index] = value;
    setList(updated);
  };

  const addListItem = (list, setList) => setList([...list, '']);
  const removeListItem = (list, setList, index) => setList(list.filter((_, i) => i !== index));

  const buildPayload = (data) => ({
    ...data,
    location: { region: data.region, city: data.city },
    requiredSkills: skills,
    benefits,
    responsibilities: responsibilities.filter(Boolean),
    qualifications: requirements.filter(Boolean),
    salaryMin: data.salaryMin ? Number(data.salaryMin) : undefined,
    salaryMax: data.salaryMax ? Number(data.salaryMax) : undefined,
    numberOfPositions: Number(data.numberOfPositions),
  });

  const onSubmit = async (data) => {
    if (skills.length === 0) { toast.error('Add at least one required skill'); return; }
    setLoading(true);
    try {
      const payload = buildPayload(data);
      if (isEdit) {
        await api.put(`/jobs/${id}`, payload);
        toast.success('Job updated! It will be reviewed before publishing. ✅');
      } else {
        await api.post('/jobs', payload);
        toast.success('Job submitted for review! Admin will approve within 24h. 🎉');
      }
      navigate('/employer/jobs');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save job');
    } finally {
      setLoading(false);
    }
  };

  const SectionTitle = ({ children }) => (
    <h2 className="text-base font-semibold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3 mb-5">{children}</h2>
  );

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white">
          {isEdit ? 'Edit Job Listing' : 'Post a New Job'}
        </h1>
        <div className="flex items-center gap-2 mt-2 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-xl border border-yellow-200 dark:border-yellow-800/50">
          <FiInfo size={14} className="text-yellow-600 dark:text-yellow-400 flex-shrink-0" />
          <p className="text-xs text-yellow-700 dark:text-yellow-300">
            All jobs are reviewed by our admin team before being published. Usually within 24 hours.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Info */}
        <div className="card p-6">
          <SectionTitle>Basic Information</SectionTitle>
          <div className="space-y-4">
            <div>
              <label className="label">Job Title *</label>
              <input
                className={`input-field ${errors.title ? 'border-red-400' : ''}`}
                placeholder="e.g. Senior Software Engineer"
                {...register('title', { required: 'Job title is required', minLength: { value: 5, message: 'Too short' } })}
              />
              {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title.message}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Category *</label>
                <select className={`input-field ${errors.category ? 'border-red-400' : ''}`} {...register('category', { required: 'Category required' })}>
                  <option value="">Select Category</option>
                  {JOB_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                {errors.category && <p className="text-red-500 text-xs mt-1">{errors.category.message}</p>}
              </div>
              <div>
                <label className="label">Number of Positions</label>
                <input type="number" min="1" max="100" className="input-field" {...register('numberOfPositions')} />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="label">Job Type *</label>
                <select className="input-field" {...register('jobType', { required: true })}>
                  {JOB_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Work Mode</label>
                <select className="input-field" {...register('workMode')}>
                  <option value="Onsite">Onsite</option>
                  <option value="Remote">Remote</option>
                  <option value="Hybrid">Hybrid</option>
                </select>
              </div>
              <div>
                <label className="label">Application Deadline *</label>
                <input
                  type="date"
                  min={new Date().toISOString().split('T')[0]}
                  className={`input-field ${errors.applicationDeadline ? 'border-red-400' : ''}`}
                  {...register('applicationDeadline', { required: 'Deadline required' })}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Location */}
        <div className="card p-6">
          <SectionTitle>Location</SectionTitle>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Region *</label>
              <select className={`input-field ${errors.region ? 'border-red-400' : ''}`} {...register('region', { required: 'Region required' })}>
                <option value="">Select Region</option>
                {CAMEROON_REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <label className="label">City *</label>
              <input
                className={`input-field ${errors.city ? 'border-red-400' : ''}`}
                placeholder="e.g. Douala"
                list="cities-list"
                {...register('city', { required: 'City required' })}
              />
              <datalist id="cities-list">
                {CAMEROON_CITIES.map((c) => <option key={c} value={c} />)}
              </datalist>
            </div>
          </div>
        </div>

        {/* Requirements */}
        <div className="card p-6">
          <SectionTitle>Requirements</SectionTitle>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <label className="label">Experience Level *</label>
              <select className="input-field" {...register('experienceLevel')}>
                {EXPERIENCE_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Education Level</label>
              <select className="input-field" {...register('educationLevel')}>
                {EDUCATION_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </div>
          </div>

          {/* Required Skills */}
          <div className="mb-4">
            <label className="label">Required Skills *</label>
            <div className="flex flex-wrap gap-2 mb-2">
              {skills.map((skill) => (
                <span key={skill} className="flex items-center gap-1 px-3 py-1 bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300 text-sm rounded-full border border-primary-200 dark:border-primary-800/30">
                  {skill}
                  <button type="button" onClick={() => setSkills(skills.filter((s) => s !== skill))} className="text-primary-400 hover:text-red-500 ml-0.5">
                    <FiX size={12} />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }}
                className="input-field flex-1 py-2 text-sm"
                placeholder="Type a skill and press Enter or click Add"
              />
              <button type="button" onClick={addSkill} className="btn-secondary py-2 px-4 text-sm flex items-center gap-1">
                <FiPlus size={14} /> Add
              </button>
            </div>
          </div>

          {/* Qualifications */}
          <div>
            <label className="label">Qualifications / Requirements</label>
            {requirements.map((req, i) => (
              <div key={i} className="flex gap-2 mb-2">
                <input
                  value={req}
                  onChange={(e) => updateListItem(requirements, setRequirements, i, e.target.value)}
                  className="input-field flex-1 py-2 text-sm"
                  placeholder={`Qualification ${i + 1}`}
                />
                {requirements.length > 1 && (
                  <button type="button" onClick={() => removeListItem(requirements, setRequirements, i)} className="p-2 text-red-400 hover:text-red-600">
                    <FiX size={16} />
                  </button>
                )}
              </div>
            ))}
            <button type="button" onClick={() => addListItem(requirements, setRequirements)} className="text-sm text-primary-600 dark:text-primary-400 flex items-center gap-1 mt-1">
              <FiPlus size={14} /> Add Qualification
            </button>
          </div>
        </div>

        {/* Description */}
        <div className="card p-6">
          <SectionTitle>Job Description</SectionTitle>
          <div className="space-y-4">
            <div>
              <label className="label">About this Role *</label>
              <textarea
                rows={6}
                className={`input-field resize-none ${errors.description ? 'border-red-400' : ''}`}
                placeholder="Describe the role, team, and what candidates will be doing day-to-day..."
                {...register('description', { required: 'Description required', minLength: { value: 100, message: 'Min 100 characters' } })}
              />
              {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>}
            </div>

            {/* Responsibilities */}
            <div>
              <label className="label">Key Responsibilities</label>
              {responsibilities.map((resp, i) => (
                <div key={i} className="flex gap-2 mb-2">
                  <input
                    value={resp}
                    onChange={(e) => updateListItem(responsibilities, setResponsibilities, i, e.target.value)}
                    className="input-field flex-1 py-2 text-sm"
                    placeholder={`Responsibility ${i + 1}`}
                  />
                  {responsibilities.length > 1 && (
                    <button type="button" onClick={() => removeListItem(responsibilities, setResponsibilities, i)} className="p-2 text-red-400">
                      <FiX size={16} />
                    </button>
                  )}
                </div>
              ))}
              <button type="button" onClick={() => addListItem(responsibilities, setResponsibilities)} className="text-sm text-primary-600 dark:text-primary-400 flex items-center gap-1">
                <FiPlus size={14} /> Add Responsibility
              </button>
            </div>
          </div>
        </div>

        {/* Compensation */}
        <div className="card p-6">
          <SectionTitle>Compensation & Benefits</SectionTitle>
          <div className="space-y-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" className="w-4 h-4 rounded accent-primary-500" {...register('isNegotiable')} />
              <span className="text-sm text-slate-700 dark:text-slate-300">Salary is negotiable / not disclosed</span>
            </label>

            {!isNegotiable && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div>
                  <label className="label text-xs">Min Salary</label>
                  <input type="number" className="input-field py-2" placeholder="150,000" {...register('salaryMin')} />
                </div>
                <div>
                  <label className="label text-xs">Max Salary</label>
                  <input type="number" className="input-field py-2" placeholder="300,000" {...register('salaryMax')} />
                </div>
                <div>
                  <label className="label text-xs">Currency</label>
                  <select className="input-field py-2" {...register('salaryCurrency')}>
                    <option value="XAF">XAF (FCFA)</option>
                    <option value="USD">USD</option>
                    <option value="EUR">EUR</option>
                  </select>
                </div>
                <div>
                  <label className="label text-xs">Period</label>
                  <select className="input-field py-2" {...register('salaryPeriod')}>
                    {SALARY_PERIODS.map((p) => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
              </div>
            )}

            {/* Benefits */}
            <div>
              <label className="label">Benefits & Perks</label>
              <div className="flex flex-wrap gap-2 mb-2">
                {benefits.map((b) => (
                  <span key={b} className="flex items-center gap-1 px-3 py-1 bg-green-50 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-sm rounded-full border border-green-200 dark:border-green-800/30">
                    {b}
                    <button type="button" onClick={() => setBenefits(benefits.filter((x) => x !== b))} className="text-green-400 hover:text-red-500 ml-0.5">
                      <FiX size={12} />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  value={benefitInput}
                  onChange={(e) => setBenefitInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addBenefit(); } }}
                  className="input-field flex-1 py-2 text-sm"
                  placeholder="e.g. Health insurance, 13th month, Transport"
                />
                <button type="button" onClick={addBenefit} className="btn-secondary py-2 px-4 text-sm">
                  <FiPlus size={14} />
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {['Health Insurance', 'Transport Allowance', '13th Month Salary', 'Housing Allowance', 'Remote Work', 'Pension', 'Professional Development'].map((b) => (
                  !benefits.includes(b) && (
                    <button key={b} type="button" onClick={() => setBenefits([...benefits, b])} className="text-xs text-slate-500 border border-dashed border-slate-300 dark:border-slate-700 px-2 py-1 rounded-full hover:border-primary-400 hover:text-primary-500 transition-colors">
                      + {b}
                    </button>
                  )
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Options */}
        <div className="card p-6">
          <SectionTitle>Visibility Options</SectionTitle>
          <div className="space-y-3">
            <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800">
              <input type="checkbox" className="w-4 h-4 rounded accent-primary-500" {...register('isUrgent')} />
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">Mark as Urgent Hire</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Shows an "Urgent" badge on your listing</p>
              </div>
            </label>
            <label className="flex items-center gap-3 cursor-pointer p-3 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800">
              <input type="checkbox" className="w-4 h-4 rounded accent-primary-500" {...register('isFeatured')} />
              <div>
                <p className="text-sm font-medium text-slate-900 dark:text-white">Featured Listing</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Highlights your job with a Featured badge</p>
              </div>
            </label>
          </div>
        </div>

        {/* Submit */}
        <div className="flex gap-4 pb-6">
          <button type="button" onClick={() => navigate('/employer/jobs')} className="btn-secondary flex-1 py-3 text-sm">
            Cancel
          </button>
          <button type="submit" disabled={loading} className="btn-primary flex-1 py-3 text-sm disabled:opacity-60 flex items-center justify-center gap-2">
            {loading ? (
              <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />{isEdit ? 'Updating...' : 'Submitting...'}</>
            ) : (
              <>{isEdit ? 'Update Job' : 'Submit for Review'} →</>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default PostJob;
