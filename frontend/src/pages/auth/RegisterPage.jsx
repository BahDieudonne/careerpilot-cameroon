import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { register as registerUser, selectAuthLoading } from '../../store/slices/authSlice';
import { CAMEROON_REGIONS, CAMEROON_CITIES, EDUCATION_LEVELS, EXPERIENCE_LEVELS, JOB_INTERESTS } from '../../utils/constants';
import { FiEye, FiEyeOff, FiCheck } from 'react-icons/fi';

const RegisterPage = () => {
  const [searchParams] = useSearchParams();
  const defaultRole = searchParams.get('role') || 'jobseeker';
  const [step, setStep] = useState(1);
  const [role, setRole] = useState(defaultRole);
  const [selectedInterests, setSelectedInterests] = useState([]);
  const [showPass, setShowPass] = useState(false);
  const dispatch = useDispatch();
  const loading = useSelector(selectAuthLoading);

  const { register, handleSubmit, watch, formState: { errors }, trigger } = useForm({ defaultValues: { role: defaultRole } });
  const password = watch('password');

  const toggleInterest = (interest) => {
    setSelectedInterests((prev) =>
      prev.includes(interest) ? prev.filter((i) => i !== interest) : [...prev, interest]
    );
  };

  const nextStep = async () => {
    const fields = step === 1 ? ['fullName', 'email', 'password', 'confirmPassword'] : ['phone', 'city', 'region'];
    const valid = await trigger(fields);
    if (valid) setStep(step + 1);
  };

  const onSubmit = (data) => {
    dispatch(registerUser({
      ...data,
      role,
      jobInterests: selectedInterests,
    }));
  };

  const stepLabels = role === 'jobseeker'
    ? ['Account', 'Location', 'Interests']
    : ['Account', 'Company'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-primary-950 to-secondary-950 flex items-center justify-center p-6">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-600 flex items-center justify-center text-xl">✈️</div>
            <span className="font-display font-bold text-xl text-white">CareerPilot Cameroon</span>
          </Link>
          <h1 className="text-2xl font-display font-bold text-white">Create Your Account</h1>
          <p className="text-slate-400 text-sm mt-1">Join Cameroon's premier job platform</p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl p-8">
          {/* Role toggle */}
          {step === 1 && (
            <div className="flex rounded-xl border border-slate-200 dark:border-slate-700 p-1 mb-6">
              {['jobseeker', 'employer'].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRole(r)}
                  className={`flex-1 py-2.5 rounded-lg text-sm font-semibold transition-all ${
                    role === r
                      ? 'bg-gradient-to-r from-primary-500 to-secondary-600 text-white shadow-md'
                      : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
                  }`}
                >
                  {r === 'jobseeker' ? '👤 Job Seeker' : '🏢 Employer'}
                </button>
              ))}
            </div>
          )}

          {/* Step indicator */}
          <div className="flex items-center justify-center gap-2 mb-6">
            {stepLabels.map((label, i) => (
              <div key={label} className="flex items-center gap-2">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  i + 1 < step ? 'bg-green-500 text-white' :
                  i + 1 === step ? 'bg-gradient-to-r from-primary-500 to-secondary-500 text-white' :
                  'bg-slate-100 dark:bg-slate-800 text-slate-400'
                }`}>
                  {i + 1 < step ? <FiCheck size={12} /> : i + 1}
                </div>
                <span className={`text-xs ${i + 1 === step ? 'text-slate-900 dark:text-white font-medium' : 'text-slate-400'}`}>{label}</span>
                {i < stepLabels.length - 1 && <div className="w-8 h-px bg-slate-200 dark:bg-slate-700" />}
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit(onSubmit)}>
            {/* Step 1: Account */}
            {step === 1 && (
              <div className="space-y-4">
                <div>
                  <label className="label">Full Name</label>
                  <input
                    className={`input-field ${errors.fullName ? 'border-red-400' : ''}`}
                    placeholder="e.g. Marie-Claire Nkembi"
                    {...register('fullName', { required: 'Full name required' })}
                  />
                  {errors.fullName && <p className="text-red-500 text-xs mt-1">{errors.fullName.message}</p>}
                </div>
                <div>
                  <label className="label">Email Address</label>
                  <input
                    type="email"
                    className={`input-field ${errors.email ? 'border-red-400' : ''}`}
                    placeholder="you@example.com"
                    {...register('email', { required: 'Email required', pattern: { value: /\S+@\S+\.\S+/, message: 'Valid email required' } })}
                  />
                  {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
                </div>
                <div>
                  <label className="label">Password</label>
                  <div className="relative">
                    <input
                      type={showPass ? 'text' : 'password'}
                      className={`input-field pr-11 ${errors.password ? 'border-red-400' : ''}`}
                      placeholder="Min 8 chars, uppercase, number"
                      {...register('password', {
                        required: 'Password required',
                        minLength: { value: 8, message: 'Min 8 characters' },
                        pattern: { value: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, message: 'Must include uppercase, lowercase, and number' },
                      })}
                    />
                    <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">
                      {showPass ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                    </button>
                  </div>
                  {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
                </div>
                <div>
                  <label className="label">Confirm Password</label>
                  <input
                    type="password"
                    className={`input-field ${errors.confirmPassword ? 'border-red-400' : ''}`}
                    placeholder="Repeat password"
                    {...register('confirmPassword', {
                      required: 'Please confirm password',
                      validate: (v) => v === password || 'Passwords do not match',
                    })}
                  />
                  {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{errors.confirmPassword.message}</p>}
                </div>
                <button type="button" onClick={nextStep} className="btn-primary w-full py-3 text-sm">Continue →</button>
              </div>
            )}

            {/* Step 2: Location or Company */}
            {step === 2 && (
              <div className="space-y-4">
                <div>
                  <label className="label">Phone Number</label>
                  <input
                    className="input-field"
                    placeholder="+237 6XX XXX XXX"
                    {...register('phone')}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">Region</label>
                    <select className="input-field" {...register('region')}>
                      <option value="">Select Region</option>
                      {CAMEROON_REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label">City</label>
                    <input className="input-field" placeholder="Your city" {...register('city')} />
                  </div>
                </div>
                {role === 'jobseeker' && (
                  <>
                    <div>
                      <label className="label">Education Level</label>
                      <select className="input-field" {...register('educationLevel')}>
                        <option value="">Select Level</option>
                        {EDUCATION_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
                      </select>
                    </div>
                    <div>
                      <label className="label">Experience Level</label>
                      <select className="input-field" {...register('experienceLevel')}>
                        <option value="">Select Level</option>
                        {EXPERIENCE_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
                      </select>
                    </div>
                  </>
                )}
                {role === 'employer' && (
                  <>
                    <div>
                      <label className="label">Company Name</label>
                      <input className="input-field" placeholder="Your company name" {...register('companyName', { required: role === 'employer' })} />
                    </div>
                    <div>
                      <label className="label">Industry</label>
                      <input className="input-field" placeholder="e.g. Technology, Healthcare" {...register('companyIndustry')} />
                    </div>
                  </>
                )}
                <div className="flex gap-3">
                  <button type="button" onClick={() => setStep(1)} className="btn-secondary flex-1 py-3 text-sm">← Back</button>
                  {role === 'employer' ? (
                    <button type="submit" disabled={loading} className="btn-primary flex-1 py-3 text-sm disabled:opacity-60">
                      {loading ? 'Creating...' : 'Create Account 🚀'}
                    </button>
                  ) : (
                    <button type="button" onClick={nextStep} className="btn-primary flex-1 py-3 text-sm">Continue →</button>
                  )}
                </div>
              </div>
            )}

            {/* Step 3: Job Interests (job seeker only) */}
            {step === 3 && role === 'jobseeker' && (
              <div>
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                  Select your areas of interest to get personalized job recommendations:
                  <span className="ml-1 font-semibold text-primary-600 dark:text-primary-400">({selectedInterests.length} selected)</span>
                </p>
                <div className="flex flex-wrap gap-2 max-h-60 overflow-y-auto pr-1 mb-5">
                  {JOB_INTERESTS.map((interest) => (
                    <button
                      key={interest}
                      type="button"
                      onClick={() => toggleInterest(interest)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                        selectedInterests.includes(interest)
                          ? 'bg-primary-500 text-white border-primary-500'
                          : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-primary-300 dark:hover:border-primary-700'
                      }`}
                    >
                      {interest}
                    </button>
                  ))}
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setStep(2)} className="btn-secondary flex-1 py-3 text-sm">← Back</button>
                  <button type="submit" disabled={loading} className="btn-primary flex-1 py-3 text-sm disabled:opacity-60">
                    {loading ? 'Creating...' : 'Create Account 🚀'}
                  </button>
                </div>
              </div>
            )}
          </form>

          <p className="text-sm text-center text-slate-500 dark:text-slate-400 mt-6">
            Already have an account? <Link to="/login" className="text-primary-600 dark:text-primary-400 font-medium">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
