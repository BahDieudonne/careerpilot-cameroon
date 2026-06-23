export const CAMEROON_REGIONS = [
  'South West', 'North West', 'Littoral', 'Centre', 'West',
  'East', 'South', 'North', 'Adamawa', 'Far North',
];

export const CAMEROON_CITIES = [
  'Buea', 'Limbe', 'Kumba', 'Tiko', 'Mundemba', 'Mamfe',
  'Bamenda', 'Bafoussam', 'Kumbo', 'Wum', 'Nkambe',
  'Douala', 'Nkongsamba', 'Edea', 'Loum', 'Mbanga',
  'Yaoundé', 'Ebolowa', 'Sangmelima', 'Kribi', 'Ambam',
  'Garoua', 'Ngaoundere', 'Maroua', 'Meiganga', 'Tibati',
  'Bertoua', 'Batouri', 'Abong-Mbang', 'Yokadouma',
  'Foumban', 'Dschang', 'Bangangte',
];

export const JOB_CATEGORIES = [
  'Software Engineering', 'Web Development', 'Mobile Development', 'DevOps & Cloud',
  'Data Science & Analytics', 'AI & Machine Learning', 'Cybersecurity', 'IT Support',
  'UI/UX Design', 'Graphic Design', 'Photography & Video', 'Architecture',
  'Digital Marketing', 'SEO & Content', 'Social Media', 'Public Relations',
  'Sales & Business Development', 'Customer Service', 'Retail',
  'Accounting & Finance', 'Banking & Insurance', 'Audit & Compliance',
  'Human Resources', 'Recruitment', 'Training & Development',
  'Healthcare & Medicine', 'Nursing', 'Pharmacy', 'Public Health',
  'Education & Teaching', 'Research & Academia', 'Library & Information',
  'Agriculture & Farming', 'Agribusiness', 'Forestry', 'Environment',
  'Engineering (Civil)', 'Engineering (Mechanical)', 'Engineering (Electrical)',
  'Construction & Real Estate', 'Architecture & Planning',
  'Transportation & Logistics', 'Supply Chain', 'Procurement',
  'Manufacturing & Production', 'Quality Control',
  'Oil & Gas', 'Mining & Extraction', 'Renewable Energy',
  'Telecommunications', 'Broadcasting & Media',
  'Journalism & Writing', 'Publishing',
  'Legal Services', 'Compliance', 'Paralegal',
  'Hospitality & Tourism', 'Food & Beverage', 'Events Management',
  'Government & Public Sector', 'Policy & Advocacy',
  'NGO & Development', 'Social Work', 'Community Development',
  'Administration & Management', 'Project Management',
  'Entrepreneurship', 'Business Development',
  'Other',
];

export const EXPERIENCE_LEVELS = [
  'Student', 'Internship', 'Entry Level', 'Junior', 'Mid-Level', 'Senior', 'Executive',
];

export const EDUCATION_LEVELS = [
  'High School', 'Diploma', 'HND', "Bachelor's Degree", "Master's Degree", 'PhD',
];

export const JOB_TYPES = [
  'Full-Time', 'Part-Time', 'Contract', 'Internship', 'Freelance', 'Volunteer', 'Temporary',
];

export const WORK_MODES = ['Onsite', 'Remote', 'Hybrid'];

export const JOB_INTERESTS = [
  'Software Engineering', 'Web Development', 'Mobile Development', 'DevOps',
  'Data Science', 'AI Engineering', 'Cybersecurity', 'UI/UX Design',
  'Graphic Design', 'Digital Marketing', 'Sales', 'Accounting', 'Finance',
  'Banking', 'Human Resources', 'Customer Service', 'Education', 'Healthcare',
  'Agriculture', 'Logistics', 'Construction', 'Telecommunications', 'Government',
  'NGOs', 'Legal', 'Hospitality', 'Manufacturing', 'Engineering', 'Transportation',
  'Retail', 'Energy', 'Media', 'Journalism', 'Administration', 'Procurement',
  'Customer Support', 'Other',
];

export const COMPANY_SIZES = ['1-10', '11-50', '51-200', '201-500', '500-1000', '1000+'];

export const SALARY_PERIODS = ['Monthly', 'Annual', 'Daily', 'Hourly', 'Project'];

export const APPLICATION_STATUSES = [
  'Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled',
  'Interview Completed', 'Offered', 'Hired', 'Rejected', 'Withdrawn',
];

export const INTERVIEW_TYPES = ['Phone', 'Video', 'In-Person', 'Technical', 'Panel', 'Group'];

export const STATUS_COLORS = {
  Applied: 'badge-blue',
  'Under Review': 'badge-yellow',
  Shortlisted: 'badge-purple',
  'Interview Scheduled': 'badge bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300',
  'Interview Completed': 'badge bg-cyan-100 dark:bg-cyan-900/40 text-cyan-700 dark:text-cyan-300',
  Offered: 'badge bg-teal-100 dark:bg-teal-900/40 text-teal-700 dark:text-teal-300',
  Hired: 'badge-green',
  Rejected: 'badge-red',
  Withdrawn: 'badge-gray',
  pending: 'badge-yellow',
  approved: 'badge-green',
  rejected: 'badge-red',
  draft: 'badge-gray',
  archived: 'badge-gray',
  closed: 'badge-red',
};

export const INDUSTRIES = [
  'Technology', 'Healthcare', 'Education', 'Finance & Banking',
  'Agriculture', 'Engineering', 'Manufacturing', 'Transportation',
  'Construction', 'Retail & E-commerce', 'Government', 'NGO & Development',
  'Hospitality & Tourism', 'Telecommunications', 'Energy & Mining',
  'Media & Entertainment', 'Legal', 'Real Estate', 'Oil & Gas', 'Other',
];

export const formatCurrency = (amount, currency = 'XAF') => {
  if (!amount) return 'Negotiable';
  return new Intl.NumberFormat('fr-CM', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

export const formatSalary = (min, max, currency = 'XAF', period = 'Monthly', isNegotiable = false) => {
  if (isNegotiable) return 'Salary Negotiable';
  if (!min && !max) return 'Salary not specified';
  if (min && max) return `${formatCurrency(min, currency)} – ${formatCurrency(max, currency)} / ${period}`;
  if (min) return `From ${formatCurrency(min, currency)} / ${period}`;
  return `Up to ${formatCurrency(max, currency)} / ${period}`;
};

export const getMatchScoreColor = (score) => {
  if (score >= 80) return 'text-green-600 dark:text-green-400';
  if (score >= 60) return 'text-yellow-600 dark:text-yellow-400';
  return 'text-red-500 dark:text-red-400';
};

export const getMatchScoreBg = (score) => {
  if (score >= 80) return 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300';
  if (score >= 60) return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300';
  return 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400';
};

export const timeAgo = (date) => {
  const now = new Date();
  const past = new Date(date);
  const diff = now - past;
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 30) return past.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  if (minutes > 0) return `${minutes}m ago`;
  return 'Just now';
};
