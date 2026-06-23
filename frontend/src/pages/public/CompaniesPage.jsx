import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import { FiSearch, FiMapPin, FiExternalLink, FiBriefcase } from 'react-icons/fi';
import { INDUSTRIES, CAMEROON_REGIONS } from '../../utils/constants';

const CompaniesPage = () => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [searchParams, setSearchParams] = useSearchParams();
  const [localSearch, setLocalSearch] = useState(searchParams.get('q') || '');

  const fetchCompanies = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/companies', { params: {
        q: searchParams.get('q') || '',
        industry: searchParams.get('industry') || '',
        region: searchParams.get('region') || '',
        page: searchParams.get('page') || 1,
        limit: 20,
      }});
      setCompanies(data.data);
      setTotal(data.total);
    } catch (_) {}
    setLoading(false);
  };

  useEffect(() => { fetchCompanies(); }, [searchParams.toString()]);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams);
    if (localSearch) params.set('q', localSearch); else params.delete('q');
    params.set('page', '1');
    setSearchParams(params);
  };

  const handleFilter = (key, value) => {
    const params = new URLSearchParams(searchParams);
    if (value) params.set(key, value); else params.delete(key);
    params.set('page', '1');
    setSearchParams(params);
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <div className="bg-gradient-to-br from-slate-900 to-primary-950 py-12">
        <div className="page-container text-center">
          <h1 className="text-3xl md:text-4xl font-display font-bold text-white mb-3">Top Employers in Cameroon</h1>
          <p className="text-slate-400 mb-8">Discover great companies hiring across all 10 regions</p>
          <form onSubmit={handleSearch} className="max-w-xl mx-auto flex gap-2">
            <div className="flex-1 flex items-center gap-2 px-4 bg-white/10 rounded-xl border border-white/20 focus-within:border-primary-400">
              <FiSearch size={16} className="text-slate-400" />
              <input value={localSearch} onChange={(e) => setLocalSearch(e.target.value)} placeholder="Search companies..." className="flex-1 py-3 bg-transparent text-white placeholder:text-slate-400 focus:outline-none text-sm" />
            </div>
            <button type="submit" className="btn-primary px-6 text-sm">Search</button>
          </form>
        </div>
      </div>

      <div className="page-container py-8">
        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-6">
          <select value={searchParams.get('industry') || ''} onChange={(e) => handleFilter('industry', e.target.value)} className="input-field py-2 text-sm w-auto">
            <option value="">All Industries</option>
            {INDUSTRIES.map((i) => <option key={i} value={i}>{i}</option>)}
          </select>
          <select value={searchParams.get('region') || ''} onChange={(e) => handleFilter('region', e.target.value)} className="input-field py-2 text-sm w-auto">
            <option value="">All Regions</option>
            {CAMEROON_REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
          </select>
          <p className="text-sm text-slate-500 dark:text-slate-400 flex items-center">
            <span className="font-semibold text-slate-900 dark:text-white mr-1">{total}</span> companies found
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array(9).fill(0).map((_, i) => (
              <div key={i} className="card p-5 animate-pulse space-y-3">
                <div className="w-14 h-14 rounded-xl bg-slate-200 dark:bg-slate-800" />
                <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded w-3/4" />
                <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : companies.length === 0 ? (
          <div className="card p-12 text-center">
            <div className="text-5xl mb-4">🏢</div>
            <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">No companies found</h3>
            <p className="text-slate-500 dark:text-slate-400">Try different search terms or filters</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {companies.map((company) => (
              <div key={company._id} className="card p-5 hover:border-primary-200 dark:hover:border-primary-800/50 group">
                <div className="flex items-start gap-4 mb-4">
                  {company.logo?.url ? (
                    <img src={company.logo.url} alt="" className="w-14 h-14 rounded-xl object-cover border border-slate-100 dark:border-slate-800 flex-shrink-0" />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary-100 to-secondary-100 dark:from-primary-900/30 dark:to-secondary-900/30 flex items-center justify-center text-2xl font-bold text-primary-500 flex-shrink-0">
                      {company.name?.[0]}
                    </div>
                  )}
                  <div className="min-w-0">
                    <h3 className="font-semibold text-slate-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 truncate">{company.name}</h3>
                    {company.industry && <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{company.industry}</p>}
                    {company.location?.city && (
                      <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                        <FiMapPin size={10} />{company.location.city}, {company.location.region}
                      </p>
                    )}
                  </div>
                </div>
                {company.description && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mb-4 leading-relaxed">{company.description}</p>
                )}
                <div className="flex items-center justify-between">
                  <Link to={`/jobs?company=${company._id}`} className="flex items-center gap-1.5 text-xs font-medium text-primary-600 dark:text-primary-400 hover:underline">
                    <FiBriefcase size={12} /> {company.openJobsCount || 0} open jobs
                  </Link>
                  {company.website && (
                    <a href={company.website} target="_blank" rel="noreferrer" className="p-1.5 rounded-lg text-slate-400 hover:text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors">
                      <FiExternalLink size={14} />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CompaniesPage;
