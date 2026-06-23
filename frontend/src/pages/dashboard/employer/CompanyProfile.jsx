import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import api from '../../../services/api';
import toast from 'react-hot-toast';
import { CAMEROON_REGIONS, CAMEROON_CITIES, INDUSTRIES, COMPANY_SIZES } from '../../../utils/constants';
import { FiUpload, FiGlobe, FiCamera, FiLink } from 'react-icons/fi';

const CompanyProfile = () => {
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [logoUploading, setLogoUploading] = useState(false);
  const [logoPreview, setLogoPreview] = useState(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    api.get('/companies/my').then(({ data }) => {
      setCompany(data.data);
      if (data.data) {
        reset({
          name: data.data.name,
          description: data.data.description,
          industry: data.data.industry,
          size: data.data.size,
          website: data.data.website,
          region: data.data.location?.region,
          city: data.data.location?.city,
          linkedIn: data.data.socialLinks?.linkedIn,
          twitter: data.data.socialLinks?.twitter,
          email: data.data.contactInfo?.email,
          phone: data.data.contactInfo?.phone,
          foundedYear: data.data.foundedYear,
        });
        if (data.data.logo?.url) setLogoPreview(data.data.logo.url);
      }
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleLogoChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error('Logo must be under 5MB'); return; }
    setLogoUploading(true);
    const formData = new FormData();
    formData.append('logo', file);
    try {
      const { data } = await api.post('/uploads/company-logo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setLogoPreview(data.data.url);
      toast.success('Logo uploaded!');
    } catch (error) {
      toast.error('Failed to upload logo');
    } finally {
      setLogoUploading(false);
    }
  };

  const onSubmit = async (data) => {
    setSaving(true);
    const payload = {
      name: data.name,
      description: data.description,
      industry: data.industry,
      size: data.size,
      website: data.website,
      foundedYear: data.foundedYear ? Number(data.foundedYear) : undefined,
      location: { region: data.region, city: data.city },
      socialLinks: { linkedIn: data.linkedIn, twitter: data.twitter },
      contactInfo: { email: data.email, phone: data.phone },
    };

    try {
      if (company) {
        await api.put(`/companies/${company._id}`, payload);
      } else {
        await api.post('/companies', payload);
      }
      toast.success('Company profile saved! ✅');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="max-w-2xl mx-auto space-y-6 animate-pulse">
      <div className="h-10 bg-slate-200 dark:bg-slate-800 rounded-xl w-1/3" />
      <div className="card p-6 space-y-4">
        {Array(4).fill(0).map((_, i) => <div key={i} className="h-12 bg-slate-200 dark:bg-slate-800 rounded-xl" />)}
      </div>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-display font-bold text-slate-900 dark:text-white">
          {company ? 'Company Profile' : 'Create Company Profile'}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Your company profile is shown on all job listings
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Logo */}
        <div className="card p-6">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-4">Company Logo</h2>
          <div className="flex items-center gap-6">
            <div className="relative">
              {logoPreview ? (
                <img src={logoPreview} alt="Logo" className="w-24 h-24 rounded-2xl object-cover border-2 border-slate-200 dark:border-slate-700" />
              ) : (
                <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary-100 to-secondary-100 dark:from-primary-900/30 dark:to-secondary-900/30 flex items-center justify-center text-4xl font-bold text-primary-500">
                  🏢
                </div>
              )}
              <label className={`absolute -bottom-2 -right-2 w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center cursor-pointer hover:bg-primary-600 shadow-lg ${logoUploading ? 'opacity-50 cursor-not-allowed' : ''}`}>
                <FiCamera size={14} className="text-white" />
                <input type="file" accept="image/*" onChange={handleLogoChange} disabled={logoUploading} className="hidden" />
              </label>
            </div>
            <div>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Upload Company Logo</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">PNG, JPG up to 5MB. Recommended: 400×400px</p>
              {logoUploading && <p className="text-xs text-primary-500 mt-1 animate-pulse">Uploading...</p>}
            </div>
          </div>
        </div>

        {/* Basic Info */}
        <div className="card p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">Basic Information</h2>
          <div>
            <label className="label">Company Name *</label>
            <input className={`input-field ${errors.name ? 'border-red-400' : ''}`} placeholder="e.g. MTN Cameroon" {...register('name', { required: 'Company name required' })} />
            {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name.message}</p>}
          </div>
          <div>
            <label className="label">About Your Company *</label>
            <textarea rows={5} className={`input-field resize-none ${errors.description ? 'border-red-400' : ''}`} placeholder="Tell candidates about your company, mission, and culture..." {...register('description', { required: 'Description required', minLength: { value: 50, message: 'Min 50 characters' } })} />
            {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description.message}</p>}
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Industry *</label>
              <select className={`input-field ${errors.industry ? 'border-red-400' : ''}`} {...register('industry', { required: 'Industry required' })}>
                <option value="">Select Industry</option>
                {INDUSTRIES.map((i) => <option key={i} value={i}>{i}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Company Size</label>
              <select className="input-field" {...register('size')}>
                <option value="">Select Size</option>
                {COMPANY_SIZES.map((s) => <option key={s} value={s}>{s} employees</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Website</label>
              <input className="input-field" placeholder="https://yourcompany.cm" type="url" {...register('website')} />
            </div>
            <div>
              <label className="label">Founded Year</label>
              <input type="number" min="1900" max={new Date().getFullYear()} className="input-field" placeholder="2010" {...register('foundedYear')} />
            </div>
          </div>
        </div>

        {/* Location */}
        <div className="card p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">Location</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Region</label>
              <select className="input-field" {...register('region')}>
                <option value="">Select Region</option>
                {CAMEROON_REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <label className="label">City</label>
              <input className="input-field" placeholder="e.g. Douala" list="co-cities" {...register('city')} />
              <datalist id="co-cities">{CAMEROON_CITIES.map((c) => <option key={c} value={c} />)}</datalist>
            </div>
          </div>
        </div>

        {/* Contact & Social */}
        <div className="card p-6 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">Contact & Social</h2>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Contact Email</label>
              <input type="email" className="input-field" placeholder="hr@company.cm" {...register('email')} />
            </div>
            <div>
              <label className="label">Contact Phone</label>
              <input className="input-field" placeholder="+237 6XX XXX XXX" {...register('phone')} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label flex items-center gap-1"><FiLink size={14} /> LinkedIn</label>
              <input className="input-field" placeholder="https://linkedin.com/company/..." {...register('linkedIn')} />
            </div>
            <div>
              <label className="label flex items-center gap-1"><FiLink size={14} /> Twitter/X</label>
              <input className="input-field" placeholder="https://twitter.com/..." {...register('twitter')} />
            </div>
          </div>
        </div>

        <div className="pb-6 flex gap-4">
          <button type="submit" disabled={saving} className="btn-primary flex-1 py-3 text-sm disabled:opacity-60">
            {saving ? 'Saving...' : company ? 'Update Profile' : 'Create Profile'} {!saving && '→'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CompanyProfile;
