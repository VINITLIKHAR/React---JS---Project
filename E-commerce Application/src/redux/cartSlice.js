import { createSlice, createAsyncThunk, isAnyOf } from "@reduxjs/toolkit";
import cartService from "../services/cartService";
import getErrorMessage from "../utils/getErrorMessage";
import { logout, logoutUser } from "./authSlice";

/* ---------- Thunks ---------- */

export const fetchCart = createAsyncThunk(
  "cart/fetchCart",
  async (_, { rejectWithValue }) => {
    try {
      return await cartService.getCart();
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const addToCart = createAsyncThunk(
  "cart/addToCart",
  async ({ productId, quantity }, { rejectWithValue }) => {
    try {
      return await cartService.addToCart(productId, quantity);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const updateCartQuantity = createAsyncThunk(
  "cart/updateCartQuantity",
  async ({ cartId, quantity }, { rejectWithValue }) => {
    try {
      return await cartService.updateQuantity(cartId, quantity);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const removeFromCart = createAsyncThunk(
  "cart/removeFromCart",
  async (cartId, { rejectWithValue }) => {
    try {
      return await cartService.removeItem(cartId);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const clearCart = createAsyncThunk(
  "cart/clearCart",
  async (_, { rejectWithValue }) => {
    try {
      return await cartService.clearCart();
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

/* ---------- State ---------- */

const EMPTY_CART = {
  total_cart_items: 0,
  total_quantity: 0,
  subtotal: 0,
  total_gst: 0,
  grand_total: 0,
  total_mrp: 0,
  discount: 0,
  total_weight: 0,
  items: [],
};

const initialState = {
  cart: EMPTY_CART,
  status: "idle",
  error: null,
  updating: false,
};

// These four thunks all return the full cart, so they share one set of reducers
const mutationThunks = [addToCart, updateCartQuantity, removeFromCart, clearCart];

/* ---------- Slice ---------- */

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // ----- first load -----
      .addCase(fetchCart.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.cart = action.payload;
      })
      .addCase(fetchCart.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload;
      })
      // ----- empty the cart when the user logs out -----
      .addCase(logout, () => initialState)
      .addCase(logoutUser.fulfilled, () => initialState)
      // ----- add / update / remove / clear -----
      .addMatcher(
        isAnyOf(...mutationThunks.map((thunk) => thunk.pending)),
        (state) => {
          state.updating = true;
        }
      )
      .addMatcher(
        isAnyOf(...mutationThunks.map((thunk) => thunk.fulfilled)),
        (state, action) => {
          state.updating = false;
          state.status = "succeeded";
          state.cart = action.payload;
        }
      )
      .addMatcher(
        isAnyOf(...mutationThunks.map((thunk) => thunk.rejected)),
        (state) => {
          state.updating = false;
        }
      );
  },
});

export default cartSlice.reducer;