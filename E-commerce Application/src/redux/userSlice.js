import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import userService from "../services/userService";
import getErrorMessage from "../utils/getErrorMessage";
import { logout, logoutUser } from "./authSlice";

export const fetchProfile = createAsyncThunk(
  "user/fetchProfile",
  async (_, { rejectWithValue, signal }) => {
    try {
      return await userService.getProfile(signal);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const updateProfile = createAsyncThunk(
  "user/updateProfile",
  async (profileData, { rejectWithValue }) => {
    try {
      return await userService.updateProfile(profileData);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const deleteAccount = createAsyncThunk(
  "user/deleteAccount",
  async (_, { rejectWithValue }) => {
    try {
      return await userService.deleteAccount();
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

const initialState = {
  profile: null,
  status: "idle",
  error: null,
  saving: false,
  deleting: false,
};

const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProfile.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchProfile.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.profile = action.payload;
      })
      .addCase(fetchProfile.rejected, (state, action) => {
        if (action.meta.aborted) return;
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(updateProfile.pending, (state) => {
        state.saving = true;
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.saving = false;
        state.profile = action.payload;
      })
      .addCase(updateProfile.rejected, (state) => {
        state.saving = false;
      })
      .addCase(deleteAccount.pending, (state) => {
        state.deleting = true;
      })
      .addCase(deleteAccount.fulfilled, (state) => {
        state.deleting = false;
      })
      .addCase(deleteAccount.rejected, (state) => {
        state.deleting = false;
      })
      .addCase(logout, () => initialState)
      .addCase(logoutUser.fulfilled, () => initialState);
  },
});

export default userSlice.reducer;