import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const AddActivityCard = createAsyncThunk(
  'Activity/AddActivityCard',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post('/Activities/addactivitycard', payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response ? error.response.data : error.message
      );
    }
  }
);

export const AddActivity = createAsyncThunk(
  'Activity/AddActivity',
  async (formData, { rejectWithValue }) => {
    try {
      const response = await api.post('/Activities/addactivity', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response ? error.response.data : error.message
      );
    }
  }
);

export const getActivities = createAsyncThunk(
  'Activity/getActivities',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/Activities/getactivities');
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response ? error.response.data : error.message
      );
    }
  }
);

export const getActivityById = createAsyncThunk(
  'Activity/getById',
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.get(`/Activities/getactivity/${id}`);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message
      );
    }
  }
);

export const updateActivity = createAsyncThunk(
  'Activity/update',
  async ({ id, data }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/Activities/updateactivity/${id}`, data);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message
      );
    }
  }
);

export const getActivityCards = createAsyncThunk(
  'Activity/getActivityCards',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/Activities/getactivitycards');
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message
      );
    }
  }
);

export const deleteActivity = createAsyncThunk(
  'Activity/delete',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/Activities/deleteactivity/${id}`);
      return id;
    } catch (error) {
      return rejectWithValue(
        error.response?.data?.message || error.message
      );
    }
  }
);

const ActivitySlice = createSlice({
  name: 'Activity',
  initialState: {
    activities: [],
    activityCards: [],
    currentActivity: null,
    activityError: null,
    activitySuccess: null,
    activityLoading: false,
  },
  reducers: {
    clearCurrentActivity: (state) => {
      state.currentActivity = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(AddActivityCard.pending, (state) => {
        state.activityLoading = true;
        state.activityError = null;
      })
      .addCase(AddActivityCard.fulfilled, (state, action) => {
        state.activityLoading = false;
        state.activitySuccess = action.payload;
        state.activityError = null;
      })
      .addCase(AddActivityCard.rejected, (state, action) => {
        state.activityLoading = false;
        state.activityError = action.payload;
      })
      .addCase(getActivities.pending, (state) => {
        state.activityLoading = true;
        state.activityError = null;
      })
      .addCase(getActivities.fulfilled, (state, action) => {
        state.activityLoading = false;
        state.activities = action.payload;
      })
      .addCase(getActivities.rejected, (state, action) => {
        state.activityLoading = false;
        state.activityError = action.payload;
      })
      .addCase(AddActivity.pending, (state) => {
        state.activityLoading = true;
        state.activityError = null;
      })
      .addCase(AddActivity.fulfilled, (state) => {
        state.activityLoading = false;
        state.activityError = null;
      })
      .addCase(AddActivity.rejected, (state, action) => {
        state.activityLoading = false;
        state.activityError = action.payload;
      })
      .addCase(getActivityCards.fulfilled, (state, action) => {
        state.activityCards = action.payload;
      })
      .addCase(getActivityById.fulfilled, (state, action) => {
        state.currentActivity = action.payload;
        state.activityLoading = false;
      })
      .addCase(updateActivity.fulfilled, (state, action) => {
        state.currentActivity = action.payload;
        const idx = state.activities.findIndex((a) => a.id === action.payload.id);
        if (idx !== -1) state.activities[idx] = action.payload;
      })
      .addCase(deleteActivity.fulfilled, (state, action) => {
        state.activities = state.activities.filter((a) => a.id !== action.payload);
        state.currentActivity = null;
      });
  },
});

export const { clearCurrentActivity } = ActivitySlice.actions;
export default ActivitySlice.reducer;
