import { configureStore } from "@reduxjs/toolkit";
import productReducer from "./productSlice";
import postReducer from "./postSlice";
import todoReducer from "./todoSlice";

export const store = configureStore({
  reducer: {
    products: productReducer,
    posts: postReducer,
    todos: todoReducer,
  },
});

export default store;
