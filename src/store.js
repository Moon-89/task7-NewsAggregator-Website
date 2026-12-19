import { configureStore } from '@reduxjs/toolkit';
import newsReducer from './newsSlice.js';

export const store = configureStore({
  reducer: {
    news: newsReducer,
  },
});
