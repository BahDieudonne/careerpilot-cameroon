import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchJobs, setFilters } from '../../store/slices/jobsSlice';
import { selectJobs, selectJobsLoading, selectJobsPagination } from '../../store/slices/jobsSlice';
import JobCard from '../../components/jobs/JobCard';
import JobFilters from '../../components/jobs/JobFilters';
import { FiSearch, FiFilter, FiX, FiGrid, FiList } from 'react-icons/fi';
import { CAMEROON_REGIONS, JOB_CATEGORIES, JOB_TYPES, EXPERIENCE_LEVELS } from '../../utils/constants';

const JobsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState('grid');
  const [localSearch, setLocalSearch] = useState(searchParams.get('q') || '');

  const dispatch = useDispatch();
  const jobs = useSelector(selectJobs);
  const loading = useSelector(selectJobsLoading);
  const { total, pages, currentPage } = useSelector(selectJobsPagination);

  const buildParams = () => ({
    q: searchParams.get('q') || '',
    category: searchParams.get('category') || '',
    region: searchParams.get('region') || '',
    city: searchParams.get('city') || '',
    jobType: searchParams.get('jobType') || '',
    experienceLevel: searchParams.get('experienceLevel') || '',
    workMode: searchParams.get('workMode') || '',
    salaryMin: searchParams.get('salaryMin') || '',
    salaryMax: searchParams.get('salaryMax') || '',
    page: searchParams.get('page') || 1,
    limit: 20,
  });

  useEffect(() => {
    const params = buildParams();
    dispatch(fetchJobs(params));
    setLocalSearch(params.q);
  }, [searchParams.toString()]);

  const handleSearch = (e) => {
    e.preventDefault();
    const newParams = new URLSearchParams(searchParams);
    if (localSearch) newParams.set('q', localSearch);
    else newParams.delete('q');
    newParams.set('page', '1');
    setSearchParams(newParams);
  };

  const handleFilter = (key, value) => {
    const newParams = new URLSearchParams(searchParams);
    if (value) newParams.set(key, value);
    else newParams.delete(key);
    newParams.set('page', '1');
    setSearchParams(newParams);
  };

  const clearFilters = () => {
    setSearchParams({});
    setLocalSearch('');
  };

  const hasActiveFilters = Array.from(searchParams.keys()).some((k) => k !== 'page');

  const setPage = (p) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set('page', p);
    setSearchParams(newParams);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* Search header */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-16 z-30">
        <div className="page-container py-4">
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="flex-1 flex items-center gap-3 px-4 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 focus-within:ring-2 focus-within:ring-primary-500 focus-within:border-transparent">
              <FiSearch size={18} className="text-slate-400" />
              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Search jobs, skills, companies..."
                className="flex-1 py-2.5 bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
              />
              {localSearch && (
                <button type="button" onClick={() => { setLocalSearch(''); handleFilter('q', ''); }} className="text-slate-400 hover:text-slate-600">
                  <FiX size={16} />
                </button>
              )}
            </div>
            <button type="submit" className="btn-primary px-6 py-2.5 text-sm">Search</button>
            <button
              type="button"
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium border transition-colors ${
                hasActiveFilters
                  ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 border-primary-200 dark:border-primary-800'
                  : 'btn-secondary'
              }`}
            >
              <FiFilter size={16} />
              Filters
              {hasActiveFilters && <span className="w-2 h-2 bg-primary-500 rounded-full" />}
            </button>
          </form>

          {/* Filter chips */}
          {showFilters && (
            <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 mt-3">
              <select
                value={searchParams.get('category') || ''}
                onChange={(e) => handleFilter('category', e.target.value)}
                className="text-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-primary-500"
              >
                <option value="">All Categories</option>
                {JOB_CATEGORIES.slice(0, 30).map((c) => <option key={c} value={c}>{c}</option>)}
              </select>

              <select
                value={searchParams.get('region') || ''}
                onChange={(e) => handleFilter('region', e.target.value)}
                className="text-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-primary-500"
              >
                <option value="">All Regions</option>
                {CAMEROON_REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>

              <select
                value={searchParams.get('jobType') || ''}
                onChange={(e) => handleFilter('jobType', e.target.value)}
                className="text-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-primary-500"
              >
                <option value="">All Types</option>
                {JOB_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>

              <select
                value={searchParams.get('experienceLevel') || ''}
                onChange={(e) => handleFilter('experienceLevel', e.target.value)}
                className="text-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-primary-500"
              >
                <option value="">All Experience</option>
                {EXPERIENCE_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>

              <select
                value={searchParams.get('workMode') || ''}
                onChange={(e) => handleFilter('workMode', e.target.value)}
                className="text-xs px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 focus:outline-none focus:ring-1 focus:ring-primary-500"
              >
                <option value="">All Modes</option>
                <option value="Onsite">Onsite</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
              </select>

              {hasActiveFilters && (
                <button onClick={clearFilters} className="text-xs text-red-500 hover:text-red-600 px-3 py-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 font-medium flex items-center gap-1">
                  <FiX size={12} /> Clear All
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Results */}
      <div className="page-container py-6">
        <div className="flex items-center justify-between mb-5">
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {loading ? 'Searching...' : (
              <><span className="font-semibold text-slate-900 dark:text-white">{total.toLocaleString()}</span> jobs found</>
            )}
          </p>
          <div className="flex items-center gap-1">
            <button onClick={() => setViewMode('grid')} className={`p-1.5 rounded-lg ${viewMode === 'grid' ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400' : 'text-slate-400 hover:text-slate-600'}`}>
              <FiGrid size={16} />
            </button>
            <button onClick={() => setViewMode('list')} className={`p-1.5 rounded-lg ${viewMode === 'list' ? 'bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400' : 'text-slate-400 hover:text-slate-600'}`}>
              <FiList size={16} />
            </button>
          </div>
        </div>

        {loading ? (
          <div className={`grid gap-4 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
            {Array(9).fill(0).map((_, i) => (
              <div key={i} className="card p-5 animate-pulse">
                <div className="flex gap-4">
                  <div className="w-12 h-12 bg-slate-200 dark:bg-slate-800 rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-slate-200 dark:bg-slate-800 rounded w-3/4" />
                    <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded w-1/2" />
                    <div className="flex gap-2 mt-3">
                      <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded w-16" />
                      <div className="h-5 bg-slate-200 dark:bg-slate-800 rounded w-16" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-20">
            <FiSearch size={48} className="text-slate-300 dark:text-slate-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">No jobs found</h3>
            <p className="text-slate-500 dark:text-slate-400 mb-6">Try adjusting your search filters</p>
            <button onClick={clearFilters} className="btn-primary">Clear Filters</button>
          </div>
        ) : (
          <>
            <div className={`grid gap-4 ${viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'}`}>
              {jobs.map((job) => <JobCard key={job._id} job={job} compact={viewMode === 'list'} />)}
            </div>

            {/* Pagination */}
            {pages > 1 && (
              <div className="flex justify-center items-center gap-2 mt-10">
                <button
                  onClick={() => setPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="btn-secondary py-2 px-4 text-sm disabled:opacity-40"
                >
                  Previous
                </button>
                {Array.from({ length: Math.min(pages, 7) }, (_, i) => {
                  const page = i + Math.max(1, currentPage - 3);
                  if (page > pages) return null;
                  return (
                    <button
                      key={page}
                      onClick={() => setPage(page)}
                      className={`w-9 h-9 rounded-xl text-sm font-medium transition-colors ${
                        page === currentPage
                          ? 'bg-primary-500 text-white'
                          : 'btn-secondary'
                      }`}
                    >
                      {page}
                    </button>
                  );
                })}
                <button
                  onClick={() => setPage(currentPage + 1)}
                  disabled={currentPage === pages}
                  className="btn-secondary py-2 px-4 text-sm disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default JobsPage;
