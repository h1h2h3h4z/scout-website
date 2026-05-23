import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const getGroups = createAsyncThunk(
  'groups/getGroups',
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get('/groups');
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response ? error.response.data : error.message
      );
    }
  }
);

export const getGroup = createAsyncThunk(
  'groups/getGroup',
  async (id, { rejectWithValue }) => {
    try {
      const response = await api.get(`/groups/${id}`);
      if (response.data.length === 0) {
        return [];
      }
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response ? error.response.data : error.message
      );
    }
  }
);

const GroupsSlice = createSlice({
  name: 'groups',
  initialState: {
    groups: [],
    group: [],
    groupLoading: false,
    groupError: null,
    statusGroupMessage: [],
    groupnumber: [],
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(getGroups.pending, (state) => {
        state.groupLoading = true;
        state.groupError = null;
      })
      .addCase(getGroups.fulfilled, (state, action) => {
        state.groupLoading = false;
        state.groups = action.payload;
      })
      .addCase(getGroups.rejected, (state, action) => {
        state.groupLoading = false;
        state.groupError = action.payload;
      })
      .addCase(getGroup.fulfilled, (state, action) => {
        state.groupLoading = false;
        state.group = action.payload.length === 0 ? [] : action.payload;
      });
  },
});

export default GroupsSlice.reducer;
