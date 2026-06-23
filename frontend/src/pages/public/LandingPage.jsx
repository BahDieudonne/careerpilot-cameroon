import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchJobs } from '../../store/slices/jobsSlice';
import { selectJobs } from '../../store/slices/jobsSlice';
import JobCard from '../../components/jobs/JobCard';
import { CAMEROON_REGIONS, JOB_CATEGORIES } from '../../utils/constants';
import {
  FiSearch, FiMapPin, FiArrowRight, FiBriefcase, FiUsers, FiTrendingUp, FiCpu,
  FiCheckCircle, FiTarget, FiZap, FiClipboard, FiShield, FiGlobe,
  FiMonitor, FiDollarSign, FiHeart, FiBook, FiSettings, FiActivity, FiSun, FiWifi,
} from 'react-icons/fi';
import { HiSparkles } from 'react-icons/hi2';
import { motion } from 'framer-motion';

const stats = [
  { label: 'Active Jobs', value: '2,400+', icon: FiBriefcase, color: 'text-primary-400' },
  { label: 'Employers', value: '500+', icon: FiUsers, color: 'text-secondary-400' },
  { label: 'Candidates Hired', value: '1,200+', icon: FiCheckCircle, color: 'text-green-400' },
  { label: 'Cities Covered', value: '50+', icon: FiMapPin, color: 'text-yellow-400' },
];

const features = [
  { icon: FiCpu, title: 'AI-Powered Tools', desc: 'Resume analyzer, cover letter generator, and interview coach powered by GPT-4.', color: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400' },
  { icon: FiTarget, title: 'Smart Job Matching', desc: 'Get matched to jobs based on your skills, experience, and preferences with accuracy scores.', color: 'bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400' },
  { icon: FiZap, title: 'Real-Time Alerts', desc: 'Instant notifications via SMS and email when jobs matching your profile are posted.', color: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400' },
  { icon: FiClipboard, title: 'Application Tracking', desc: 'Track every application from submission to hire in one clear dashboard.', color: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400' },
  { icon: FiShield, title: 'Verified Employers', desc: 'All employers are verified. Jobs go through admin approval before publishing.', color: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400' },
  { icon: FiGlobe, title: 'All 10 Regions', desc: 'Jobs from every region of Cameroon — from Douala to Maroua, Buea to Bertoua.', color: 'bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400' },
];

const topCategories = [
  { name: 'Technology', icon: FiMonitor, count: '320+' },
  { name: 'Finance & Banking', icon: FiDollarSign, count: '180+' },
  { name: 'Healthcare', icon: FiHeart, count: '240+' },
  { name: 'Education', icon: FiBook, count: '150+' },
  { name: 'Engineering', icon: FiSettings, count: '200+' },
  { name: 'NGO & Development', icon: FiActivity, count: '90+' },
  { name: 'Agriculture', icon: FiSun, count: '110+' },
  { name: 'Telecommunications', icon: FiWifi, count: '80+' },
];

const LandingPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchLocation, setSearchLocation] = useState('');
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const featuredJobs = useSelector(selectJobs);

  useEffect(() => {
    dispatch(fetchJobs({ limit: 6, featured: 'true' }));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery) params.set('q', searchQuery);
    if (searchLocation) params.set('region', searchLocation);
    navigate(`/jobs?${params.toString()}`);
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-primary-950 to-secondary-950 dark:from-slate-950 dark:via-primary-950 dark:to-slate-950 py-20 md:py-32">
        {/* Decorative elements */}
        <div className="absolute inset-0 bg-mesh opacity-40" />
        <div className="absolute top-20 right-0 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-secondary-500/10 rounded-full blur-3xl" />

        <div className="relative page-container text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 text-white/80 text-sm mb-8 backdrop-blur-sm">
            <HiSparkles className="text-yellow-400" size={16} />
            Cameroon's #1 AI-Powered Job Platform 🇨🇲
          </div>

          <h1 className="text-4xl md:text-6xl lg:text-7xl font-display font-extrabold text-white leading-tight mb-6">
            Land Your Dream Job
            <br />
            <span className="bg-gradient-to-r from-primary-400 via-secondary-400 to-purple-400 bg-clip-text text-transparent">
              Across Cameroon
            </span>
          </h1>

          <p className="text-lg md:text-xl text-slate-300 max-w-2xl mx-auto mb-10">
            Connect with top employers in all 10 regions. Use AI tools to optimize your resume, generate cover letters, and prepare for interviews.
          </p>

          {/* Search Bar */}
          <form onSubmit={handleSearch} className="max-w-3xl mx-auto">
            <div className="flex flex-col sm:flex-row gap-2 p-2 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-white/20">
              <div className="flex-1 flex items-center gap-3 px-4">
                <FiSearch size={20} className="text-slate-400 flex-shrink-0" />
                <input
                  type="text"
                  placeholder="Job title, skills, or company..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full py-3 bg-transparent text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none text-sm"
                />
              </div>
              <div className="flex items-center gap-3 px-4 border-t sm:border-t-0 sm:border-l border-slate-200 dark:border-slate-700 pt-2 sm:pt-0">
                <FiMapPin size={20} className="text-slate-400 flex-shrink-0" />
                <select
                  value={searchLocation}
                  onChange={(e) => setSearchLocation(e.target.value)}
                  className="py-3 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none text-sm pr-2"
                >
                  <option value="" className="bg-white dark:bg-slate-900">All Regions</option>
                  {CAMEROON_REGIONS.map((r) => <option key={r} value={r} className="bg-white dark:bg-slate-900 text-slate-900 dark:text-white">{r}</option>)}
                </select>
              </div>
              <button type="submit" className="btn-primary px-8 py-3 text-sm rounded-xl whitespace-nowrap">
                Search Jobs
              </button>
            </div>
          </form>

          <div className="flex flex-wrap justify-center gap-2 mt-6">
            {['Software Engineer', 'Accountant', 'Nurse', 'Teacher', 'Digital Marketer'].map((term) => (
              <button
                key={term}
                onClick={() => navigate(`/jobs?q=${term}`)}
                className="px-3 py-1.5 text-xs bg-white/10 hover:bg-white/20 text-white rounded-full border border-white/20 transition-colors"
              >
                {term}
              </button>
            ))}
          </div>
        </div>

        {/* Stats */}
        <div className="relative page-container mt-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {stats.map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="card-glass p-4 text-center">
                <Icon size={24} className={`${color} mx-auto mb-1`} />
                <div className="text-2xl font-display font-bold text-white">{value}</div>
                <div className="text-xs text-slate-400">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Top Categories */}
      <section className="py-16 bg-white dark:bg-slate-900">
        <div className="page-container">
          <div className="text-center mb-10">
            <h2 className="section-title mb-3">Explore by Industry</h2>
            <p className="text-slate-500 dark:text-slate-400">Find opportunities across all major sectors in Cameroon</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {topCategories.map(({ name, icon: Icon, count }) => (
              <Link
                key={name}
                to={`/jobs?category=${name}`}
                className="card p-5 text-center hover:border-primary-200 dark:hover:border-primary-800/50 group"
              >
                <div className="w-12 h-12 rounded-xl bg-primary-50 dark:bg-primary-900/30 flex items-center justify-center mx-auto mb-3 group-hover:bg-primary-100 dark:group-hover:bg-primary-900/50 transition-colors">
                  <Icon size={22} className="text-primary-600 dark:text-primary-400" />
                </div>
                <h3 className="font-semibold text-sm text-slate-800 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400">{name}</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{count} jobs</p>
              </Link>
            ))}
          </div>
          <div className="text-center mt-8">
            <Link to="/jobs" className="btn-outline inline-flex items-center gap-2">
              View All Categories <FiArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Jobs */}
      {featuredJobs.length > 0 && (
        <section className="py-16 bg-slate-50 dark:bg-slate-950">
          <div className="page-container">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="section-title mb-1">Latest Opportunities</h2>
                <p className="text-slate-500 dark:text-slate-400">Fresh jobs approved and published today</p>
              </div>
              <Link to="/jobs" className="btn-secondary hidden md:flex items-center gap-2 text-sm">
                View All <FiArrowRight size={14} />
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {featuredJobs.slice(0, 6).map((job) => <JobCard key={job._id} job={job} />)}
            </div>
            <div className="text-center mt-8 md:hidden">
              <Link to="/jobs" className="btn-outline inline-flex items-center gap-2">
                View All Jobs <FiArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Features */}
      <section className="py-16 bg-white dark:bg-slate-900">
        <div className="page-container">
          <div className="text-center mb-12">
            <h2 className="section-title mb-3">Why CareerPilot Cameroon?</h2>
            <p className="text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
              We built the platform Cameroon professionals deserve — modern, intelligent, and built for our unique market.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(({ title, desc, icon: Icon, color }) => (
              <div key={title} className="card p-6 hover:border-primary-200 dark:hover:border-primary-800/50 group">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${color}`}>
                  <Icon size={22} />
                </div>
                <h3 className="font-semibold text-slate-900 dark:text-white mb-2 group-hover:text-primary-600 dark:group-hover:text-primary-400">{title}</h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-primary-600 to-secondary-700 relative overflow-hidden">
        <div className="absolute inset-0 bg-mesh opacity-20" />
        <div className="relative page-container text-center">
          <h2 className="text-3xl md:text-4xl font-display font-bold text-white mb-4">
            Ready to Advance Your Career?
          </h2>
          <p className="text-primary-100 text-lg mb-8 max-w-xl mx-auto">
            Join thousands of Cameroonian professionals already using CareerPilot to find their next opportunity.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/register" className="bg-white text-primary-600 font-bold px-8 py-4 rounded-xl hover:bg-primary-50 transition-colors shadow-lg inline-flex items-center gap-2">
              <HiSparkles size={18} /> Create Free Account
            </Link>
            <Link to="/register?role=employer" className="border-2 border-white/60 text-white font-bold px-8 py-4 rounded-xl hover:bg-white/10 transition-colors inline-flex items-center gap-2">
              <FiBriefcase size={18} /> Hire Talent
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
