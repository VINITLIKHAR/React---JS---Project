import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import authService from "../services/authService";

const getErrorMessage = (error) =>
  error.response?.data?.message ||
  "Something went wrong. Please check your connection and try again.";

export const sendLoginOtp = createAsyncThunk(
  "auth/sendLoginOtp",
  async (mobile, { rejectWithValue }) => {
    try {
      return await authService.sendOtp(mobile);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const verifyLoginOtp = createAsyncThunk(
  "auth/verifyLoginOtp",
  async (credentials, { rejectWithValue }) => {
    try {
      return await authService.verifyOtp(credentials);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

// NEW
export const sendRegisterOtp = createAsyncThunk(
  "auth/sendRegisterOtp",
  async (userData, { rejectWithValue }) => {
    try {
      return await authService.sendRegisterOtp(userData);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

// NEW
export const verifyRegisterOtp = createAsyncThunk(
  "auth/verifyRegisterOtp",
  async (credentials, { rejectWithValue }) => {
    try {
      return await authService.verifyRegisterOtp(credentials);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

// NEW
export const logoutUser = createAsyncThunk("auth/logoutUser", async () => {
  try {
    await authService.logout();
  } catch (error) {
    console.warn("Server logout failed, clearing local session anyway:", error.message);
  }
});

const savedUser = localStorage.getItem("shopease_user");

const initialState = {
  user: savedUser ? JSON.parse(savedUser) : null,
  token: localStorage.getItem("shopease_token"),
  loading: false,
  error: null,
};

// NEW: one shared function that clears the session
const clearAuth = (state) => {
  state.user = null;
  state.token = null;
  state.loading = false;
  state.error = null;
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: clearAuth,
    clearError: (state) => {
      state.error = null;
    },
    updateUser: (state, action) => {
      if (state.user) {
        state.user = { ...state.user, ...action.payload };
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // ---------- login: send OTP ----------
      .addCase(sendLoginOtp.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(sendLoginOtp.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload.direct_login) {
          state.user = action.payload.user;
          state.token = action.payload.token;
        }
      })
      .addCase(sendLoginOtp.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // ---------- login: verify OTP ----------
      .addCase(verifyLoginOtp.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(verifyLoginOtp.fulfilled, (state, action) => {
        const { token, user } = action.payload;
        state.loading = false;
        state.user = user;
        state.token = token;
      })
      .addCase(verifyLoginOtp.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // ---------- register: send OTP (NEW) ----------
      .addCase(sendRegisterOtp.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(sendRegisterOtp.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(sendRegisterOtp.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // ---------- register: verify OTP (NEW) ----------
      .addCase(verifyRegisterOtp.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(verifyRegisterOtp.fulfilled, (state, action) => {
        const { token, user } = action.payload;
        state.loading = false;
        state.user = user;
        state.token = token;
      })
      .addCase(verifyRegisterOtp.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // ---------- logout (NEW) ----------
      .addCase(logoutUser.fulfilled, clearAuth);
  },
});

export const { logout, clearError, updateUser } = authSlice.actions;
export default authSlice.reducer;
