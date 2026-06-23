// src/components/jobs/JobFilters.jsx
// Standalone filter panel (currently used inline, kept as stub for extensibility)
import { CAMEROON_REGIONS, JOB_CATEGORIES, JOB_TYPES, EXPERIENCE_LEVELS } from '../../utils/constants';

const JobFilters = ({ filters, onChange, onClear }) => (
  <div className="card p-5 space-y-4">
    <div className="flex items-center justify-between">
      <h3 className="font-semibold text-slate-900 dark:text-white">Filters</h3>
      <button onClick={onClear} className="text-xs text-red-500 hover:text-red-600">Clear All</button>
    </div>
    <div>
      <label className="label text-xs">Category</label>
      <select className="input-field text-sm py-2" value={filters.category || ''} onChange={(e) => onChange('category', e.target.value)}>
        <option value="">All Categories</option>
        {JOB_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
      </select>
    </div>
    <div>
      <label className="label text-xs">Region</label>
      <select className="input-field text-sm py-2" value={filters.region || ''} onChange={(e) => onChange('region', e.target.value)}>
        <option value="">All Regions</option>
        {CAMEROON_REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
      </select>
    </div>
    <div>
      <label className="label text-xs">Job Type</label>
      <select className="input-field text-sm py-2" value={filters.jobType || ''} onChange={(e) => onChange('jobType', e.target.value)}>
        <option value="">All Types</option>
        {JOB_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
      </select>
    </div>
    <div>
      <label className="label text-xs">Experience</label>
      <select className="input-field text-sm py-2" value={filters.experienceLevel || ''} onChange={(e) => onChange('experienceLevel', e.target.value)}>
        <option value="">Any Level</option>
        {EXPERIENCE_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
      </select>
    </div>
    <div>
      <label className="label text-xs">Work Mode</label>
      <select className="input-field text-sm py-2" value={filters.workMode || ''} onChange={(e) => onChange('workMode', e.target.value)}>
        <option value="">All Modes</option>
        <option value="Onsite">Onsite</option>
        <option value="Remote">Remote</option>
        <option value="Hybrid">Hybrid</option>
      </select>
    </div>
  </div>
);

export default JobFilters;
