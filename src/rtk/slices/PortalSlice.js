import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const fetchMyPortal = createAsyncThunk(
  'portal/fetch',
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get('/portal/me');
      return res.data;
    } catch (e) {
      return rejectWithValue(e.response?.data?.message || e.message);
    }
  }
);

const PortalSlice = createSlice({
  name: 'portal',
  initialState: {
    data: null,
    loading: false,
    error: null,
  },
  reducers: {
    clearPortal: (state) => {
      state.data = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyPortal.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMyPortal.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
      })
      .addCase(fetchMyPortal.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearPortal } = PortalSlice.actions;
export default PortalSlice.reducer;
