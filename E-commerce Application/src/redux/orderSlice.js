import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import orderService from "../services/orderService";
import getErrorMessage from "../utils/getErrorMessage";
import { logout, logoutUser } from "./authSlice";

/* ---------- Thunks: checkout (Step 8) ---------- */

export const fetchShippingCharge = createAsyncThunk(
  "orders/fetchShippingCharge",
  async (params, { rejectWithValue, signal }) => {
    try {
      return await orderService.getDeliveryCharge(params, signal);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const placeOrder = createAsyncThunk(
  "orders/placeOrder",
  async (orderData, { rejectWithValue }) => {
    try {
      return await orderService.placeOrder(orderData);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

/* ---------- Thunks: my orders (Step 9) ---------- */

export const fetchOrders = createAsyncThunk(
  "orders/fetchOrders",
  async (queryParams, { rejectWithValue, signal }) => {
    try {
      return await orderService.getOrders(queryParams, signal);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const fetchOrderDetail = createAsyncThunk(
  "orders/fetchOrderDetail",
  async (id, { rejectWithValue, signal }) => {
    try {
      return await orderService.getOrderById(id, signal);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

export const cancelOrder = createAsyncThunk(
  "orders/cancelOrder",
  async (cancelData, { rejectWithValue }) => {
    try {
      return await orderService.cancelOrder(cancelData);
    } catch (error) {
      return rejectWithValue(getErrorMessage(error));
    }
  }
);

/* ---------- State ---------- */

const initialState = {
  // checkout
  shipping: { status: "idle", charge: 0, pincode: null, error: null },
  placing: false,

  // order history page
  list: {
    items: [],
    totalOrders: 0,
    currentPage: 1,
    totalPages: 0,
    loading: true,
    error: null,
  },

  // order details page
  detail: { item: null, status: "idle", error: null, requestedId: null },
  cancelling: false,
};

/* ---------- Slice ---------- */

const orderSlice = createSlice({
  name: "orders",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // ----- checkout: delivery charge -----
      .addCase(fetchShippingCharge.pending, (state, action) => {
        state.shipping = {
          status: "loading",
          charge: 0,
          pincode: action.meta.arg.pincode,
          error: null,
        };
      })
      .addCase(fetchShippingCharge.fulfilled, (state, action) => {
        const { charge } = action.payload;

        if (charge === null) {
          state.shipping.status = "failed";
          state.shipping.error = "Delivery is not available for this pincode.";
        } else {
          state.shipping.status = "succeeded";
          state.shipping.charge = charge;
        }
      })
      .addCase(fetchShippingCharge.rejected, (state, action) => {
        if (action.meta.aborted) return;
        state.shipping.status = "failed";
        state.shipping.error = action.payload;
      })
      // ----- checkout: place order -----
      .addCase(placeOrder.pending, (state) => {
        state.placing = true;
      })
      .addCase(placeOrder.fulfilled, (state) => {
        state.placing = false;
      })
      .addCase(placeOrder.rejected, (state) => {
        state.placing = false;
      })
      // ----- order history -----
      .addCase(fetchOrders.pending, (state) => {
        state.list.loading = true;
        state.list.error = null;
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.list.loading = false;
        state.list.items = action.payload.orders ?? [];
        state.list.totalOrders = action.payload.total_orders ?? 0;
        state.list.currentPage = action.payload.current_page ?? 1;
        state.list.totalPages = action.payload.total_pages ?? 0;
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        if (action.meta.aborted) return;
        state.list.loading = false;
        state.list.error = action.payload;
      })
      // ----- one order -----
      .addCase(fetchOrderDetail.pending, (state, action) => {
        state.detail.status = "loading";
        state.detail.error = null;
        state.detail.requestedId = action.meta.arg;
      })
      .addCase(fetchOrderDetail.fulfilled, (state, action) => {
        state.detail.status = "succeeded";
        state.detail.item = action.payload;
      })
      .addCase(fetchOrderDetail.rejected, (state, action) => {
        if (action.meta.aborted) return;
        state.detail.status = "failed";
        state.detail.error = action.payload;
      })
      // ----- cancel order -----
      .addCase(cancelOrder.pending, (state) => {
        state.cancelling = true;
      })
      .addCase(cancelOrder.fulfilled, (state, action) => {
        state.cancelling = false;

        const { order_id: cancelledId } = action.payload;

        if (state.detail.item?.order_id === cancelledId) {
          state.detail.item.status = "cancelled";
        }

        const listRow = state.list.items.find((order) => order.order_id === cancelledId);

        if (listRow) {
          listRow.status = "cancelled";
        }
      })
      .addCase(cancelOrder.rejected, (state) => {
        state.cancelling = false;
      })
      // ----- reset on logout -----
      .addCase(logout, () => initialState)
      .addCase(logoutUser.fulfilled, () => initialState);
  },
});

export default orderSlice.reducer;