import { createSlice } from "@reduxjs/toolkit";

export const WISHLIST_STORAGE_KEY = "shopease_wishlist";

const loadWishlist = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(WISHLIST_STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

// Every product (home, list, detail) has these fields, so we keep only these
const toWishlistItem = (product) => ({
  id: Number(product.id),
  name: product.name,
  image: product.image ?? "",
  price: Number(product.price) || 0,
  mrp: Number(product.mrp) || 0,
});

const initialState = {
  items: loadWishlist(),
};

const wishlistSlice = createSlice({
  name: "wishlist",
  initialState,
  reducers: {
    toggleWishlist: (state, action) => {
      const item = toWishlistItem(action.payload);
      const index = state.items.findIndex((existing) => existing.id === item.id);

      if (index === -1) {
        state.items.unshift(item);
      } else {
        state.items.splice(index, 1);
      }
    },
    removeFromWishlist: (state, action) => {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
  },
});

export const { toggleWishlist, removeFromWishlist } = wishlistSlice.actions;

export const selectWishlistItems = (state) => state.wishlist.items;

export const selectIsInWishlist = (productId) => (state) =>
    state.wishlist.items.some((item) => item.id === productId);

export default wishlistSlice.reducer;
