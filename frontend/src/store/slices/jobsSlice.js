import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../services/api';

export const fetchJobs = createAsyncThunk('jobs/fetchJobs', async (params, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/jobs', { params });
    return data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Failed to fetch jobs');
  }
});

export const fetchJob = createAsyncThunk('jobs/fetchJob', async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.get(`/jobs/${id}`);
    return data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message);
  }
});

export const fetchRecommendedJobs = createAsyncThunk('jobs/fetchRecommended', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/jobs/recommended');
    return data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message);
  }
});

export const fetchSavedJobs = createAsyncThunk('jobs/fetchSaved', async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/jobs/saved');
    return data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message);
  }
});

export const toggleSaveJob = createAsyncThunk('jobs/toggleSave', async (jobId, { rejectWithValue }) => {
  try {
    const { data } = await api.patch(`/jobs/${jobId}/save`);
    return { jobId, saved: data.saved };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message);
  }
});

const jobsSlice = createSlice({
  name: 'jobs',
  initialState: {
    list: [],
    total: 0,
    pages: 0,
    currentPage: 1,
    currentJob: null,
    recommended: [],
    saved: [],
    loading: false,
    jobLoading: false,
    error: null,
    filters: {
      q: '',
      category: '',
      region: '',
      jobType: '',
      experienceLevel: '',
      workMode: '',
      salaryMin: '',
      salaryMax: '',
    },
  },
  reducers: {
    setFilters: (state, action) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = { q: '', category: '', region: '', jobType: '', experienceLevel: '', workMode: '', salaryMin: '', salaryMax: '' };
    },
    clearCurrentJob: (state) => { state.currentJob = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchJobs.pending, (state) => { state.loading = true; state.error = null; })
      .addCase(fetchJobs.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload.data;
        state.total = action.payload.total;
        state.pages = action.payload.pages;
        state.currentPage = action.payload.currentPage;
      })
      .addCase(fetchJobs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchJob.pending, (state) => { state.jobLoading = true; })
      .addCase(fetchJob.fulfilled, (state, action) => {
        state.jobLoading = false;
        state.currentJob = action.payload;
      })
      .addCase(fetchJob.rejected, (state) => { state.jobLoading = false; })
      .addCase(fetchRecommendedJobs.fulfilled, (state, action) => { state.recommended = action.payload; })
      .addCase(fetchSavedJobs.fulfilled, (state, action) => { state.saved = action.payload; })
      .addCase(toggleSaveJob.fulfilled, (state, action) => {
        const { jobId, saved } = action.payload;
        if (state.currentJob?._id === jobId) {
          state.currentJob.isSaved = saved;
        }
      });
  },
});

export const { setFilters, clearFilters, clearCurrentJob } = jobsSlice.actions;
export default jobsSlice.reducer;

export const selectJobs = (state) => state.jobs.list;
export const selectJobsLoading = (state) => state.jobs.loading;
export const selectCurrentJob = (state) => state.jobs.currentJob;
export const selectRecommendedJobs = (state) => state.jobs.recommended;
export const selectSavedJobs = (state) => state.jobs.saved;
export const selectJobsPagination = (state) => ({
  total: state.jobs.total,
  pages: state.jobs.pages,
  currentPage: state.jobs.currentPage,
});

