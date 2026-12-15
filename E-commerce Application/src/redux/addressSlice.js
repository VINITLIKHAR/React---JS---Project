import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import addressService from "../services/addressService";
import getErrorMessage from "../utils/getErrorMessage";
import { logout, logoutUser } from "./authSlice";

export const fetchAddresses = createAsyncThunk(
  "address/fetchAddresses",
  async (_, { rejectWithValue }) => {
    try {
      return await addressService.getAddresses();
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const addAddress = createAsyncThunk(
  "address/addAddress",
  async (address, { rejectWithValue }) => {
    try {
      return await addressService.saveAddress(address);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

const initialState = {
  items: [],
  status: "idle",
  error: null,
  saving: false,
};

// Same order as the server: default address first, then newest first
const byDefaultThenNewest = (a, b) => b.is_default - a.is_default || b.id - a.id;

const addressSlice = createSlice({
  name: "address",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAddresses.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchAddresses.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.items = action.payload;
      })
      .addCase(fetchAddresses.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(addAddress.pending, (state) => {
        state.saving = true;
      })
      .addCase(addAddress.fulfilled, (state, action) => {
        state.saving = false;

        const address = action.payload;

        if (address.is_default === 1) {
          state.items.forEach((item) => {
            item.is_default = 0;
          });
        }

        state.items.push(address);
        state.items.sort(byDefaultThenNewest);
      })
      .addCase(addAddress.rejected, (state) => {
        state.saving = false;
      })
      .addCase(logout, () => initialState)
      .addCase(logoutUser.fulfilled, () => initialState);
  },
});

export default addressSlice.reducer;