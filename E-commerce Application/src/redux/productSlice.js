import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import productService from "../services/productService";
import getErrorMessage from "../utils/getErrorMessage";

export const fetchProducts = createAsyncThunk(
  "products/fetchProducts",
  async (queryParams, { rejectWithValue, signal }) => {
    try {
      return await productService.getProducts(queryParams, signal);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

const initialState = {
  items: [],
  totalProducts: 0,
  currentPage: 1,
  totalPages: 0,
  loading: true,
  error: null,
};

const productSlice = createSlice({
  name: "products",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.products ?? [];
        state.totalProducts = action.payload.total_products ?? 0;
        state.currentPage = action.payload.current_page ?? 1;
        state.totalPages = action.payload.total_pages ?? 0;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        if (action.meta.aborted) return;
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default productSlice.reducer;