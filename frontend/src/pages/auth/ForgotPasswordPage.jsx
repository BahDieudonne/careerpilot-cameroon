// ForgotPasswordPage.jsx
import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import toast from 'react-hot-toast';

export const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
    } catch (_) {
      setSent(true); // Always show success
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-primary-950 flex items-center justify-center p-6">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 text-white font-display font-bold text-xl">
            <span className="text-3xl">✈️</span> CareerPilot Cameroon
          </Link>
        </div>
        <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl p-8">
          {sent ? (
            <div className="text-center py-6">
              <div className="text-5xl mb-4">📧</div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Check Your Email</h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm">If an account exists for <strong>{email}</strong>, we've sent a reset link. Check your inbox and spam folder.</p>
              <Link to="/login" className="btn-primary inline-flex mt-6 py-2.5 px-6 text-sm">Back to Login</Link>
            </div>
          ) : (
            <>
              <h2 className="text-2xl font-display font-bold text-slate-900 dark:text-white mb-1">Reset Password</h2>
              <p className="text-slate-500 dark:text-slate-400 text-sm mb-6">Enter your email to receive a reset link</p>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="label">Email Address</label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-field" placeholder="you@example.com" required />
                </div>
                <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-sm disabled:opacity-60">
                  {loading ? 'Sending...' : 'Send Reset Link'}
                </button>
              </form>
              <p className="text-sm text-center text-slate-500 mt-6">
                <Link to="/login" className="text-primary-600 dark:text-primary-400">← Back to Login</Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
