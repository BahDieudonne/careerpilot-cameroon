// LoginPage.jsx
import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm } from 'react-hook-form';
import { login } from '../../store/slices/authSlice';
import { selectAuthLoading } from '../../store/slices/authSlice';
import { FiMail, FiLock, FiEye, FiEyeOff } from 'react-icons/fi';
import { HiSparkles } from 'react-icons/hi2';

export const LoginPage = () => {
  const [showPass, setShowPass] = useState(false);
  const dispatch = useDispatch();
  const loading = useSelector(selectAuthLoading);
  const location = useLocation();
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = (data) => dispatch(login(data));

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-primary-950 to-secondary-950 flex">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 flex-col justify-center p-16 relative">
        <div className="absolute inset-0 bg-mesh opacity-30" />
        <div className="relative">
          <Link to="/" className="flex items-center gap-3 mb-12">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-primary-500 to-secondary-600 flex items-center justify-center text-2xl">✈️</div>
            <div>
              <p className="font-display font-bold text-2xl text-white">CareerPilot</p>
              <p className="text-sm text-primary-400">Cameroon 🇨🇲</p>
            </div>
          </Link>
          <h1 className="text-4xl font-display font-bold text-white leading-tight mb-6">
            Welcome back to your career journey
          </h1>
          <p className="text-slate-300 text-lg leading-relaxed mb-10">
            Thousands of Cameroonian professionals trust CareerPilot to find their dream jobs and advance their careers.
          </p>
          <div className="space-y-4">
            {[
              { icon: '🎯', text: 'AI-powered job matching with 90%+ accuracy' },
              { icon: '⚡', text: 'Real-time notifications via SMS and email' },
              { icon: '📊', text: 'Complete application tracking dashboard' },
            ].map((item) => (
              <div key={item.text} className="flex items-center gap-3 text-slate-300">
                <span className="text-xl">{item.icon}</span>
                <span>{item.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl p-8">
            <div className="lg:hidden mb-6 text-center">
              <Link to="/" className="inline-flex items-center gap-2 mb-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-600 flex items-center justify-center text-xl">✈️</div>
                <span className="font-display font-bold text-xl text-slate-900 dark:text-white">CareerPilot</span>
              </Link>
            </div>

            <h2 className="text-2xl font-display font-bold text-slate-900 dark:text-white mb-1">Sign in</h2>
            <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">
              Don't have an account? <Link to="/register" className="text-primary-600 dark:text-primary-400 font-medium">Create one free</Link>
            </p>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="label">Email Address</label>
                <div className="relative">
                  <FiMail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    placeholder="you@example.com"
                    className={`input-field pl-11 ${errors.email ? 'border-red-400' : ''}`}
                    {...register('email', { required: 'Email is required' })}
                  />
                </div>
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
              </div>

              <div>
                <label className="label">Password</label>
                <div className="relative">
                  <FiLock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    placeholder="••••••••"
                    className={`input-field pl-11 pr-11 ${errors.password ? 'border-red-400' : ''}`}
                    {...register('password', { required: 'Password is required' })}
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                    {showPass ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                  </button>
                </div>
                {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
              </div>

              <div className="flex justify-end">
                <Link to="/forgot-password" className="text-sm text-primary-600 dark:text-primary-400 hover:underline">Forgot password?</Link>
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-sm disabled:opacity-60">
                {loading ? 'Signing in...' : 'Sign In →'}
              </button>
            </form>

            <p className="text-xs text-slate-400 dark:text-slate-500 text-center mt-6">
              By signing in, you agree to our{' '}
              <a href="#" className="text-primary-500">Terms</a> and{' '}
              <a href="#" className="text-primary-500">Privacy Policy</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
