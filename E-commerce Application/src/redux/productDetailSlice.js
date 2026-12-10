import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import productDetailService from "../services/productDetailService";
import productService from "../services/productService";
import getErrorMessage from "../utils/getErrorMessage";

export const fetchProductDetail = createAsyncThunk(
  "productDetail/fetchProductDetail",
  async (id, { rejectWithValue, signal }) => {
    try {
      return await productDetailService.getProductById(id, signal);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const fetchRelatedProducts = createAsyncThunk(
  "productDetail/fetchRelatedProducts",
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

const initialState = {
  item: null,
  status: "idle",
  error: null,
  requestedId: null,
  related: [],
  relatedCategoryId: null,
};

const productDetailSlice = createSlice({
  name: "productDetail",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProductDetail.pending, (state, action) => {
        state.status = "loading";
        state.error = null;
        state.requestedId = action.meta.arg;
      })
      .addCase(fetchProductDetail.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.item = action.payload;
      })
      .addCase(fetchProductDetail.rejected, (state, action) => {
        if (action.meta.aborted) return;
        state.status = "failed";
        state.error = action.payload;
      })
      .addCase(fetchRelatedProducts.fulfilled, (state, action) => {
        state.related = action.payload.products ?? [];
        state.relatedCategoryId = action.meta.arg;
      });
  },
});

export default productDetailSlice.reducer;