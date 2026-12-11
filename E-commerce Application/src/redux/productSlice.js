import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import productService from "../services/productService";
import getErrorMessage from "../utils/getErrorMessage";

/* ---------- Thunks ---------- */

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

export const fetchProductDetail = createAsyncThunk(
  "products/fetchProductDetail",
  async (id, { rejectWithValue, signal }) => {
    try {
      return await productService.getProductById(id, signal);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const fetchRelatedProducts = createAsyncThunk(
  "products/fetchRelatedProducts",
  async (categoryId, { rejectWithValue, signal }) => {
    try {
      return await productService.getProducts(
        { page: 1, category_id: categoryId },
        signal
      );
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

/* ---------- State ---------- */

const initialState = {
  // product list (Products page)
  items: [],
  totalProducts: 0,
  currentPage: 1,
  totalPages: 0,
  loading: true,
  error: null,

  // single product (ProductDetails page)
  detail: null,
  detailStatus: "idle",
  detailError: null,
  requestedId: null,
  related: [],
  relatedCategoryId: null,
};

/* ---------- Slice ---------- */

const productSlice = createSlice({
  name: "products",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // ----- list -----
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
      })
      // ----- single product -----
      .addCase(fetchProductDetail.pending, (state, action) => {
        state.detailStatus = "loading";
        state.detailError = null;
        state.requestedId = action.meta.arg;
      })
      .addCase(fetchProductDetail.fulfilled, (state, action) => {
        state.detailStatus = "succeeded";
        state.detail = action.payload;
      })
      .addCase(fetchProductDetail.rejected, (state, action) => {
        if (action.meta.aborted) return;
        state.detailStatus = "failed";
        state.detailError = action.payload;
      })
      // ----- related products (bonus feature: no pending / rejected) -----
      .addCase(fetchRelatedProducts.fulfilled, (state, action) => {
        state.related = action.payload.products ?? [];
        state.relatedCategoryId = action.meta.arg;
      });
  },
});

export default productSlice.reducer;