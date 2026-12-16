import { createSlice, createAsyncThunk, isAnyOf } from "@reduxjs/toolkit";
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

export const updateAddress = createAsyncThunk(
  "address/updateAddress",
  async (address, { rejectWithValue }) => {
    try {
      return await addressService.updateAddress(address);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const deleteAddress = createAsyncThunk(
  "address/deleteAddress",
  async (id, { rejectWithValue }) => {
    try {
      await addressService.deleteAddress(id);
      return id;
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

const mutationThunks = [addAddress, updateAddress, deleteAddress];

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
      .addCase(updateAddress.fulfilled, (state, action) => {
        state.saving = false;

        const updated = action.payload;

        if (updated.is_default === 1) {
          state.items.forEach((item) => {
            item.is_default = 0;
          });
        }

        const index = state.items.findIndex((item) => item.id === updated.id);

        if (index === -1) {
          state.items.push(updated);
        } else {
          state.items[index] = updated;
        }

        state.items.sort(byDefaultThenNewest);
      })
      .addCase(deleteAddress.fulfilled, (state, action) => {
        state.saving = false;
        state.items = state.items.filter((item) => item.id !== action.payload);
      })
      .addCase(logout, () => initialState)
      .addCase(logoutUser.fulfilled, () => initialState)
      // all three mutations share their pending / rejected handling
      .addMatcher(isAnyOf(...mutationThunks.map((thunk) => thunk.pending)), (state) => {
        state.saving = true;
      })
      .addMatcher(isAnyOf(...mutationThunks.map((thunk) => thunk.rejected)), (state) => {
        state.saving = false;
      });
  },
});

export default addressSlice.reducer;