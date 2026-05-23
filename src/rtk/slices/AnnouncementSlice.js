import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const fetchAnnouncements = createAsyncThunk(
  'announcements/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get('/announcements/my');
      return res.data;
    } catch (e) {
      return rejectWithValue(e.response?.data?.message || e.message);
    }
  }
);

export const postAnnouncement = createAsyncThunk(
  'announcements/post',
  async (payload, { rejectWithValue }) => {
    try {
      const res = await api.post('/announcements', payload);
      return res.data;
    } catch (e) {
      return rejectWithValue(e.response?.data?.message || e.message);
    }
  }
);

export const removeAnnouncement = createAsyncThunk(
  'announcements/delete',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/announcements/${id}`);
      return id;
    } catch (e) {
      return rejectWithValue(e.response?.data?.message || e.message);
    }
  }
);

const AnnouncementSlice = createSlice({
  name: 'announcements',
  initialState: { list: [], loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAnnouncements.fulfilled, (state, action) => {
        state.list = action.payload;
        state.loading = false;
      })
      .addCase(postAnnouncement.fulfilled, (state, action) => {
        state.list = [action.payload, ...state.list];
      })
      .addCase(removeAnnouncement.fulfilled, (state, action) => {
        state.list = state.list.filter((a) => a.id !== action.payload);
      });
  },
});

export default AnnouncementSlice.reducer;
