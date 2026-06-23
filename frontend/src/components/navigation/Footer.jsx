import { Link } from 'react-router-dom';
import { FiMail, FiPhone, FiMapPin } from 'react-icons/fi';
import { FaLinkedin, FaTwitter, FaFacebook, FaWhatsapp } from 'react-icons/fa';

const Footer = () => (
  <footer className="bg-slate-900 dark:bg-slate-950 text-slate-300 border-t border-slate-800">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Brand */}
        <div className="md:col-span-1">
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-600 flex items-center justify-center">
              <span className="text-lg">✈️</span>
            </div>
            <div>
              <p className="font-display font-bold text-white">CareerPilot</p>
              <p className="text-xs text-primary-400">Cameroon 🇨🇲</p>
            </div>
          </div>
          <p className="text-sm text-slate-400 leading-relaxed mb-4">
            Cameroon's premier AI-powered job platform connecting talent with top employers across all 10 regions.
          </p>
          <div className="flex gap-3">
            {[FaLinkedin, FaTwitter, FaFacebook, FaWhatsapp].map((Icon, i) => (
              <a key={i} href="#" className="p-2 rounded-lg bg-slate-800 hover:bg-primary-600 transition-colors text-slate-400 hover:text-white">
                <Icon size={14} />
              </a>
            ))}
          </div>
        </div>

        {/* Job Seekers */}
        <div>
          <h3 className="text-white font-semibold mb-4">Job Seekers</h3>
          <ul className="space-y-2">
            {['Browse Jobs', 'Career Advice', 'AI Resume Builder', 'Interview Prep', 'Register Free'].map((item) => (
              <li key={item}>
                <Link to="/jobs" className="text-sm text-slate-400 hover:text-primary-400 transition-colors">{item}</Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Employers */}
        <div>
          <h3 className="text-white font-semibold mb-4">Employers</h3>
          <ul className="space-y-2">
            {['Post a Job', 'Browse Candidates', 'Pricing Plans', 'ATS Features', 'Register Company'].map((item) => (
              <li key={item}>
                <Link to="/register" className="text-sm text-slate-400 hover:text-primary-400 transition-colors">{item}</Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="text-white font-semibold mb-4">Contact Us</h3>
          <ul className="space-y-3">
            <li className="flex items-start gap-2.5 text-sm text-slate-400">
              <FiMapPin size={14} className="mt-0.5 flex-shrink-0 text-primary-500" />
              Buea, South West Region, Cameroon
            </li>
            <li className="flex items-center gap-2.5 text-sm text-slate-400">
              <FiMail size={14} className="text-primary-500" />
              support@careerpilot.cm
            </li>
            <li className="flex items-center gap-2.5 text-sm text-slate-400">
              <FiPhone size={14} className="text-primary-500" />
              +237 6XX XXX XXX
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-slate-800 mt-10 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
        <p className="text-xs text-slate-500">
          © {new Date().getFullYear()} CareerPilot Cameroon. All rights reserved.
        </p>
        <div className="flex gap-4 text-xs text-slate-500">
          <Link to="/privacy" className="hover:text-slate-300">Privacy Policy</Link>
          <Link to="/terms" className="hover:text-slate-300">Terms of Service</Link>
          <Link to="/cookies" className="hover:text-slate-300">Cookie Policy</Link>
        </div>
      </div>
    </div>
  </footer>
);

export default Footer;
