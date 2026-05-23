import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const submitContact = createAsyncThunk(
  'contact/submit',
  async (payload, { rejectWithValue }) => {
    try {
      const res = await api.post('/contact', payload);
      return res.data;
    } catch (e) {
      return rejectWithValue(e.response?.data?.message || e.message);
    }
  }
);

export const fetchContacts = createAsyncThunk(
  'contact/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get('/contact');
      return res.data;
    } catch (e) {
      return rejectWithValue(e.response?.data?.message || e.message);
    }
  }
);

export const linkContactMember = createAsyncThunk(
  'contact/linkMember',
  async ({ contactId, memberId }, { rejectWithValue }) => {
    try {
      const res = await api.patch(`/contact/${contactId}/link-member`, { memberId });
      return res.data;
    } catch (e) {
      return rejectWithValue(e.response?.data?.message || e.message);
    }
  }
);

export const updateContactStatus = createAsyncThunk(
  'contact/updateStatus',
  async ({ id, status }, { rejectWithValue }) => {
    try {
      const res = await api.patch(`/contact/${id}/status`, { status });
      return res.data;
    } catch (e) {
      return rejectWithValue(e.response?.data?.message || e.message);
    }
  }
);

const ContactSlice = createSlice({
  name: 'contact',
  initialState: {
    requests: [],
    loading: false,
    error: null,
    successMessage: null,
  },
  reducers: {
    clearContactMessage: (state) => {
      state.successMessage = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(submitContact.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(submitContact.fulfilled, (state, action) => {
        state.loading = false;
        state.successMessage = action.payload.message;
      })
      .addCase(submitContact.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchContacts.fulfilled, (state, action) => {
        state.requests = action.payload;
      })
      .addCase(updateContactStatus.fulfilled, (state, action) => {
        const idx = state.requests.findIndex((r) => r.id === action.payload.id);
        if (idx !== -1) state.requests[idx] = action.payload;
      })
      .addCase(linkContactMember.fulfilled, (state, action) => {
        const idx = state.requests.findIndex((r) => r.id === action.payload.id);
        if (idx !== -1) state.requests[idx] = action.payload;
      });
  },
});

export const { clearContactMessage } = ContactSlice.actions;
export default ContactSlice.reducer;
