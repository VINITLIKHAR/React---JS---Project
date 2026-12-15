import { configureStore } from "@reduxjs/toolkit";
import authReducer from "./authSlice";
import homeReducer from "./homeSlice";
import productReducer from "./productSlice";
import categoryReducer from "./categorySlice";
import cartReducer from "./cartSlice";
import addressReducer from "./addressSlice";                       // NEW
import orderReducer from "./orderSlice";                           // NEW
import wishlistReducer, { WISHLIST_STORAGE_KEY } from "./wishlistSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    home: homeReducer,
    products: productReducer,
    categories: categoryReducer,
    cart: cartReducer,
    addresses: addressReducer,                                     // NEW
    orders: orderReducer,                                          // NEW
    wishlist: wishlistReducer,
  },
});

let previousWishlist = store.getState().wishlist.items;

store.subscribe(() => {
  const currentWishlist = store.getState().wishlist.items;

  if (currentWishlist !== previousWishlist) {
    previousWishlist = currentWishlist;

    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(currentWishlist));
    } catch (error) {
      console.warn("Could not save wishlist:", error.message);
    }
  }
});