import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const fetchMembers = createAsyncThunk('members/fetchMembers', async (_, { rejectWithValue }) => {
  try {
    const response = await api.get('/members');
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response ? error.response.data : error.message);
  }
});

export const AddMember = createAsyncThunk('members/addMember', async (formData, { rejectWithValue }) => {
  try {
    const response = await api.post('/members/addmember', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response ? error.response.data : error.message);
  }
});

export const addLeader = createAsyncThunk('members/addLeader', async (formData, { rejectWithValue }) => {
  try {
    const response = await api.post('/leaders/addleaders', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response ? error.response.data : error.message);
  }
});

export const deleteLeader = createAsyncThunk('members/deleteLeader', async (id, { rejectWithValue }) => {
  try {
    const response = await api.post(`/leaders/deleteleader/${id}`);
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response ? error.response.data : error.message);
  }
});

export const getLeaders = createAsyncThunk('members/getLeaders', async (_, { rejectWithValue }) => {
  try {
    const response = await api.get('/leaders');
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response ? error.response.data : error.message);
  }
});

export const fetchMyProfile = createAsyncThunk(
  'members/fetchMyProfile',
  async (_, { rejectWithValue }) => {
    try {
      const res = await api.get('/members/me/profile');
      return res.data;
    } catch (e) {
      return rejectWithValue(e.response?.data?.message || e.message);
    }
  }
);

export const updateMyProfile = createAsyncThunk(
  'members/updateMyProfile',
  async (formData, { rejectWithValue }) => {
    try {
      const res = await api.put('/members/me/profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return res.data;
    } catch (e) {
      return rejectWithValue(e.response?.data?.message || e.message);
    }
  }
);

export const fetchMemberById = createAsyncThunk(
  'members/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      const res = await api.get(`/members/${id}`);
      return res.data;
    } catch (e) {
      return rejectWithValue(e.response?.data?.message || e.message);
    }
  }
);

export const updateMember = createAsyncThunk(
  'members/updateMember',
  async ({ id, formData }, { rejectWithValue }) => {
    try {
      const res = await api.put(`/members/${id}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return res.data;
    } catch (e) {
      return rejectWithValue(e.response?.data?.message || e.message);
    }
  }
);

export const deleteMember = createAsyncThunk('members/deleteMember', async (id, { rejectWithValue }) => {
  try {
    const response = await api.delete(`/members/${id}`);
    return { id, message: response.data.message };
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || error.message);
  }
});

export const addAdmin = createAsyncThunk('members/addAdmin', async (formData, { rejectWithValue }) => {
  try {
    const response = await api.post('/createadmin', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  } catch (error) {
    return rejectWithValue(error.response ? error.response.data : error.message);
  }
});

const MemberSlice = createSlice({
  name: 'member',
  initialState: {
    members: [],
    leaders: [],
    Membersloading: false,
    Memberserror: null,
    Addmembermessage: null,
    leaderLoading: false,
    leaderError: null,
    addAdminmessage: null,
    getleadersloading: false,
    getleaderserror: null,
  },
  reducers: {
    clearMembermessage: (state) => {
      state.Addmembermessage = null;
      state.leaderError = null;
    },
    clearGetLeadersError: (state) => {
      state.getleaderserror = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMembers.pending, (state) => {
        state.Membersloading = true;
        state.Memberserror = null;
      })
      .addCase(fetchMembers.fulfilled, (state, action) => {
        state.Membersloading = false;
        state.members = action.payload;
      })
      .addCase(fetchMembers.rejected, (state, action) => {
        state.Membersloading = false;
        state.Memberserror = action.payload || action.error.message;
      })
      .addCase(AddMember.pending, (state) => {
        state.leaderLoading = true;
        state.Addmembermessage = null;
      })
      .addCase(AddMember.fulfilled, (state, action) => {
        state.leaderLoading = false;
        state.Addmembermessage = action.payload;
      })
      .addCase(AddMember.rejected, (state, action) => {
        state.leaderLoading = false;
        state.Addmembermessage = action.payload || 'حدث خطأ أثناء إضافة العضو';
      })
      .addCase(addLeader.pending, (state) => {
        state.leaderLoading = true;
        state.leaderError = null;
      })
      .addCase(addLeader.fulfilled, (state, action) => {
        state.leaderLoading = false;
        state.leaders.push(action.payload);
      })
      .addCase(addLeader.rejected, (state, action) => {
        state.leaderLoading = false;
        state.leaderError = action.payload || action.error.message;
      })
      .addCase(getLeaders.pending, (state) => {
        state.getleadersloading = true;
        state.getleaderserror = null;
      })
      .addCase(getLeaders.fulfilled, (state, action) => {
        state.getleadersloading = false;
        state.leaders = action.payload;
      })
      .addCase(getLeaders.rejected, (state, action) => {
        state.getleadersloading = false;
        state.getleaderserror = action.payload || action.error.message;
      })
      .addCase(deleteLeader.fulfilled, (state, action) => {
        state.leaders = action.payload;
      })
      .addCase(deleteLeader.rejected, (state, action) => {
        state.leaderError = action.payload || action.error.message;
      })
      .addCase(addAdmin.fulfilled, (state, action) => {
        state.addAdminmessage = action.payload;
      })
      .addCase(addAdmin.rejected, (state, action) => {
        state.addAdminmessage = action.payload;
      });
  },
});

export const { clearMembermessage, clearGetLeadersError } = MemberSlice.actions;
export default MemberSlice.reducer;
