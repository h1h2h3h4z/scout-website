import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import api from '../../api/axios';

export const login = createAsyncThunk(
  'Authorization/user',
  async (payload, { rejectWithValue }) => {
    try {
      const response = await api.post('/Auth/login', payload);
      return response.data;
    } catch (error) {
      return rejectWithValue(
        error.response ? error.response.data : error.message
      );
    }
  }
);

const AuthSlice = createSlice({
  name: 'Auth',
  initialState: {
    user: null,
    loginError: null,
  },
  reducers: {
    logout: (state) => {
      state.user = null;
      state.loginError = null;
      localStorage.removeItem('user');
    },
    setUserFromLocalStorage: (state, action) => {
      state.user = action.payload;
    },
    clearLoginError: (state) => {
      state.loginError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(login.fulfilled, (state, action) => {
        state.user = action.payload;
        localStorage.setItem('user', JSON.stringify(action.payload));
        state.loginError = null;
      })
      .addCase(login.rejected, (state, action) => {
        state.loginError = action.payload;
      });
  },
});

export const { logout, setUserFromLocalStorage, clearLoginError } = AuthSlice.actions;
export default AuthSlice.reducer;
