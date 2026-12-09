import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import homeService from "../services/homeService";
import getErrorMessage from "../utils/getErrorMessage";

export const fetchHomeData = createAsyncThunk(
  "home/fetchHomeData",
  async (_, { rejectWithValue }) => {
    try {
      return await homeService.getHomeData();
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

const initialState = {
  banners: [],
  offers: [],
  categories: [],
  bestSellers: [],
  loading: false,
  error: null,
};

const homeSlice = createSlice({
  name: "home",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchHomeData.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchHomeData.fulfilled, (state, action) => {
        state.loading = false;
        state.banners = action.payload.banners ?? [];
        state.offers = action.payload.featured_offers ?? [];
        state.categories = action.payload.categories_with_products ?? [];
        state.bestSellers = action.payload.best_sellers ?? [];
      })
      .addCase(fetchHomeData.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default homeSlice.reducer;