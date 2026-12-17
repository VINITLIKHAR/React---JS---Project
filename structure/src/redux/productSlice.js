import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as storeService from "../services/storeService";

const errMsg = (e) =>
  e?.response?.data?.message || e?.message || "Something went wrong";

/* ------------------------------ THUNKS ------------------------------ */

export const fetchProducts = createAsyncThunk(
  "products/fetchAll",
  async (params, { rejectWithValue }) => {
    try {
      return await storeService.getProducts(params);
    } catch (e) {
      return rejectWithValue(errMsg(e));
    }
  },
);

export const fetchFeatured = createAsyncThunk(
  "products/fetchFeatured",
  async (_, { rejectWithValue }) => {
    try {
      const data = await storeService.getProducts({
        limit: 8,
        sortBy: "rating",
        order: "desc",
      });
      return data.products;
    } catch (e) {
      return rejectWithValue(errMsg(e));
    }
  },
);

export const fetchCategories = createAsyncThunk(
  "products/fetchCategories",
  async (_, { rejectWithValue }) => {
    try {
      return await storeService.getCategories();
    } catch (e) {
      return rejectWithValue(errMsg(e));
    }
  },
);

export const fetchProductById = createAsyncThunk(
  "products/fetchById",
  async (id, { getState, rejectWithValue }) => {
    // Jo product humne khud add kiya hai wo server pe nahi hota, state se do
    const local = getState().products.localAdded.find(
      (p) => String(p.id) === String(id),
    );
    if (local) return local;
    try {
      return await storeService.getProductById(id);
    } catch (e) {
      return rejectWithValue(errMsg(e));
    }
  },
);

export const addProduct = createAsyncThunk(
  "products/add",
  async (data, { rejectWithValue }) => {
    try {
      await storeService.createProduct(data); // DummyJSON fake response deta hai
      // Server hamesha id=195 deta hai, isliye apni unique id banate hain
      return {
        rating: 0,
        reviews: [],
        tags: [],
        images: data.thumbnail ? [data.thumbnail] : [],
        availabilityStatus: data.stock > 0 ? "In Stock" : "Out of Stock",
        ...data,
        id: Date.now(),
        isLocal: true,
      };
    } catch (e) {
      return rejectWithValue(errMsg(e));
    }
  },
);

export const updateProduct = createAsyncThunk(
  "products/update",
  async ({ id, data, isLocal }, { rejectWithValue }) => {
    try {
      if (!isLocal) await storeService.editProduct(id, data);
      return { id, data };
    } catch (e) {
      return rejectWithValue(errMsg(e));
    }
  },
);

export const deleteProduct = createAsyncThunk(
  "products/delete",
  async ({ id, isLocal }, { rejectWithValue }) => {
    try {
      if (!isLocal) await storeService.removeProduct(id);
      return { id, isLocal };
    } catch (e) {
      return rejectWithValue(errMsg(e));
    }
  },
);

/* ------------------------------ HELPERS ------------------------------ */
// DummyJSON add/update/delete server me save nahi karta. Isliye changes
// hum Redux me yaad rakhte hain (overrides / deletedIds / localAdded).

const applyChanges = (list, state) =>
  list
    .filter((p) => !state.deletedIds.includes(p.id))
    .map((p) => (state.overrides[p.id] ? { ...p, ...state.overrides[p.id] } : p));

/* ------------------------------ SLICE ------------------------------ */

const initialState = {
  items: [],
  total: 0,
  limit: 12,
  loading: false,
  error: null,

  featured: [],
  featuredLoading: false,

  categories: [],

  current: null,
  detailLoading: false,
  detailError: null,

  saving: false,

  filters: { q: "", category: "", sort: "", page: 1 },

  // fake-API changes yaad rakhne ke liye
  localAdded: [],
  overrides: {},
  deletedIds: [],
};

const productSlice = createSlice({
  name: "products",
  initialState,
  reducers: {
    // Search aur category ab SAATH me chalte hain (ek dusre ko reset nahi karte)
    setQuery(state, { payload }) {
      state.filters.q = payload;
      state.filters.page = 1;
    },
    setCategory(state, { payload }) {
      state.filters.category = payload;
      state.filters.page = 1;
    },
    setSort(state, { payload }) {
      state.filters.sort = payload;
      state.filters.page = 1;
    },
    setPage(state, { payload }) {
      state.filters.page = payload;
    },
    resetFilters(state) {
      state.filters = initialState.filters;
    },
    clearCurrent(state) {
      state.current = null;
      state.detailError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      /* list */
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, { payload, meta }) => {
        const { skip = 0, q, category } = meta.arg;
        const unfiltered = !q && !category;
        let list = applyChanges(payload.products, state);
        let total = payload.total;

        if (unfiltered) {
          if (skip === 0) list = [...state.localAdded, ...list];
          total = total + state.localAdded.length - state.deletedIds.length;
        }
        state.items = list;
        state.total = Math.max(total, 0);
        state.loading = false;
      })
      .addCase(fetchProducts.rejected, (state, { payload, error }) => {
        state.loading = false;
        state.error = payload || error.message;
      })

      /* featured (Home) */
      .addCase(fetchFeatured.pending, (state) => {
        state.featuredLoading = true;
      })
      .addCase(fetchFeatured.fulfilled, (state, { payload }) => {
        state.featured = applyChanges(payload, state);
        state.featuredLoading = false;
      })
      .addCase(fetchFeatured.rejected, (state) => {
        state.featuredLoading = false;
      })

      /* categories */
      .addCase(fetchCategories.fulfilled, (state, { payload }) => {
        state.categories = payload;
      })

      /* single product */
      .addCase(fetchProductById.pending, (state) => {
        state.detailLoading = true;
        state.detailError = null;
        state.current = null;
      })
      .addCase(fetchProductById.fulfilled, (state, { payload }) => {
        state.detailLoading = false;
        if (state.deletedIds.includes(payload.id)) {
          state.detailError = "This product has been deleted.";
          return;
        }
        state.current = state.overrides[payload.id]
          ? { ...payload, ...state.overrides[payload.id] }
          : payload;
      })
      .addCase(fetchProductById.rejected, (state, { payload, error }) => {
        state.detailLoading = false;
        state.detailError = payload || error.message;
      })

      /* add */
      .addCase(addProduct.pending, (state) => {
        state.saving = true;
      })
      .addCase(addProduct.fulfilled, (state, { payload }) => {
        state.saving = false;
        state.localAdded.unshift(payload);
        state.items.unshift(payload);
        state.total += 1;
      })
      .addCase(addProduct.rejected, (state) => {
        state.saving = false;
      })

      /* update */
      .addCase(updateProduct.pending, (state) => {
        state.saving = true;
      })
      .addCase(updateProduct.fulfilled, (state, { payload }) => {
        state.saving = false;
        const { id, data } = payload;
        const patch = (p) => (p.id === id ? { ...p, ...data } : p);

        if (state.localAdded.some((p) => p.id === id)) {
          state.localAdded = state.localAdded.map(patch);
        } else {
          state.overrides[id] = { ...state.overrides[id], ...data };
        }
        state.items = state.items.map(patch);
        state.featured = state.featured.map(patch);
        if (state.current?.id === id) state.current = patch(state.current);
      })
      .addCase(updateProduct.rejected, (state) => {
        state.saving = false;
      })

      /* delete */
      .addCase(deleteProduct.fulfilled, (state, { payload }) => {
        const { id, isLocal } = payload;
        if (isLocal) {
          state.localAdded = state.localAdded.filter((p) => p.id !== id);
        } else {
          state.deletedIds.push(id);
        }
        state.items = state.items.filter((p) => p.id !== id);
        state.featured = state.featured.filter((p) => p.id !== id);
        state.total = Math.max(state.total - 1, 0);
      });
  },
});

export const {
  setQuery,
  setCategory,
  setSort,
  setPage,
  resetFilters,
  clearCurrent,
} = productSlice.actions;

export default productSlice.reducer;
