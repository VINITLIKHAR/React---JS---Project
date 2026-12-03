import axiosInstance from "../api/axiosInstance";

// GET https://dummyjson.com/carts/user/1
export const getCartsByUser = async (userId) => {
  const { data } = await axiosInstance.get(`/carts/user/${userId}`);
  return data.carts || [];
};

// POST https://dummyjson.com/carts/add (the API simulates saving the cart)
export const addCart = async ({ userId, items }) => {
  const { data } = await axiosInstance.post("/carts/add", {
    userId,
    products: items.map((i) => ({ id: i.id, quantity: i.qty })),
  });
  return data;
};

// PUT https://dummyjson.com/carts/1 (replace the products of a cart)
export const updateCart = async (cartId, items) => {
  const { data } = await axiosInstance.put(`/carts/${cartId}`, {
    merge: false,
    products: items.map((i) => ({ id: i.id, quantity: i.qty })),
  });
  return data;
};

// DELETE https://dummyjson.com/carts/1
export const deleteCart = async (cartId) => {
  const { data } = await axiosInstance.delete(`/carts/${cartId}`);
  return data;
};
