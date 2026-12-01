import axiosInstance from "../api/axiosInstance";
import { USD_TO_INR } from "./productService";

// Convert an API cart into the shape of our orders
const mapCart = (c) => {
  const items = c.products.map((p) => ({
    id: p.id,
    name: p.title,
    image: p.thumbnail,
    price: Math.round((p.discountedTotal / p.quantity) * USD_TO_INR), // price of 1 piece, after discount
    qty: p.quantity,
  }));

  return {
    id: `ORD-${String(c.id).padStart(4, "0")}`,
    status: "Delivered",
    date: null, // the API has no date
    payment: "",
    shipTo: "",
    items,
    total: items.reduce((sum, i) => sum + i.price * i.qty, 0),
  };
};

// GET https://dummyjson.com/carts/user/1
export const getCartsByUser = async (userId) => {
  const { data } = await axiosInstance.get(`/carts/user/${userId}`);
  return data.carts.map(mapCart);
};

// POST https://dummyjson.com/carts/add  (the API pretends to save the cart)
export const addCart = async ({ userId, items }) => {
  const { data } = await axiosInstance.post("/carts/add", {
    userId,
    products: items.map((i) => ({ id: i.id, quantity: i.qty })),
  });
  return data;
};


// PUT https://dummyjson.com/carts/51  (replace the products of a cart)
export const updateCart = async (cartId, items) => {
  const { data } = await axiosInstance.put(`/carts/${cartId}`, {
    merge: false,
    products: items.map((i) => ({ id: i.id, quantity: i.qty })),
  });
  return data;
};

// DELETE https://dummyjson.com/carts/51
export const deleteCart = async (cartId) => {
  const { data } = await axiosInstance.delete(`/carts/${cartId}`);
  return data;
};