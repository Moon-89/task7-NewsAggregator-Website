import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axios from 'axios';

const NEWS_API = 'https://newsapi.org/v2';

export const fetchArticles = createAsyncThunk(
  'news/fetchArticles',
  async ({ apiKey, filters }, { rejectWithValue }) => {
    if (!apiKey?.trim()) {
      return rejectWithValue('Add your NewsAPI key to load articles.');
    }
    if ((filters.from || filters.to) && !filters.query && !filters.source && !filters.category) {
      return rejectWithValue('Add a keyword, choose a category, or select a source to filter by date.');
    }

    const useTopHeadlines = !filters.from && !filters.to && !filters.source
      && (!filters.query || filters.category);
    let endpoint = `${NEWS_API}/everything`;
    let params = { language: 'en', pageSize: 24, sortBy: 'publishedAt' };

    if (useTopHeadlines) {
      endpoint = `${NEWS_API}/top-headlines`;
      params = { country: 'us', language: 'en', pageSize: 24 };

      if (filters.category) params.category = filters.category;
      if (filters.query) params.q = filters.query;
    } else {
      if (filters.query || filters.category) {
        params.q = [filters.query, filters.category].filter(Boolean).join(' ');
      }
      if (filters.from) params.from = filters.from;
      if (filters.to) params.to = filters.to;
      if (filters.source) params.sources = filters.source;
    }

    try {
      const { data } = await axios.get(endpoint, {
        params,
        headers: { 'X-Api-Key': apiKey.trim() },
      });
      return data.articles ?? [];
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Could not load articles.';
      return rejectWithValue(message);
    }
  },
);

export const fetchSources = createAsyncThunk(
  'news/fetchSources',
  async (apiKey, { rejectWithValue }) => {
    if (!apiKey?.trim()) return rejectWithValue('Add your NewsAPI key to load sources.');
    try {
      const { data } = await axios.get(`${NEWS_API}/sources`, {
        params: { language: 'en' },
        headers: { 'X-Api-Key': apiKey.trim() },
      });
      return data.sources ?? [];
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || error.message || 'Could not load sources.');
    }
  },
);

const newsSlice = createSlice({
  name: 'news',
  initialState: {
    articles: [],
    sources: [],
    status: 'idle',
    sourcesStatus: 'idle',
    error: null,
    sourcesError: null,
  },
  reducers: {
    clearArticles(state) {
      state.articles = [];
      state.status = 'idle';
      state.error = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchArticles.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchArticles.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.articles = action.payload;
      })
      .addCase(fetchArticles.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error.message;
      })
      .addCase(fetchSources.pending, (state) => {
        state.sourcesStatus = 'loading';
        state.sourcesError = null;
      })
      .addCase(fetchSources.fulfilled, (state, action) => {
        state.sourcesStatus = 'succeeded';
        state.sources = action.payload;
      })
      .addCase(fetchSources.rejected, (state, action) => {
        state.sourcesStatus = 'failed';
        state.sourcesError = action.payload || action.error.message;
      });
  },
});

export const { clearArticles } = newsSlice.actions;
export default newsSlice.reducer;
