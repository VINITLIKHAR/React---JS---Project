import { configureStore } from "@reduxjs/toolkit";
import productReducer from "./productSlice";
import postReducer from "./postSlice";

export const store = configureStore({
  reducer: {
    products: productReducer,
    posts: postReducer,
  },
});

export default store;
