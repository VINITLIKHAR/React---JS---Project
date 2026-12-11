import axiosInstance from "../api/axiosInstance";

const UPLOADS_URL = import.meta.env.VITE_UPLOADS_URL;

const toImageUrl = (image) => {
  if (!image) return "";
  if (image.startsWith("http")) return image;
  return `${UPLOADS_URL}/products/${image}`;
};

const normalizeCart = (cart) => ({
  ...cart,
  items: (cart.items ?? []).map((item) => ({
    ...item,
    image: toImageUrl(item.image),
  })),
});

const getCart = async () => {
  const response = await axiosInstance.get("/get_cart");
  return normalizeCart(response.data.data);
};

const addToCart = async (productId, quantity) => {
  const response = await axiosInstance.post("/add_to_cart", {
    product_id: productId,
    quantity,
  });
  return normalizeCart(response.data.data);
};

const updateQuantity = async (cartId, quantity) => {
  const response = await axiosInstance.post("/update_cart_quantity", {
    cart_id: cartId,
    quantity,
  });
  return normalizeCart(response.data.data);
};

const removeItem = async (cartId) => {
  const response = await axiosInstance.post("/remove_from_cart", {
    cart_id: cartId,
  });
  return normalizeCart(response.data.data);
};

const clearCart = async () => {
  const response = await axiosInstance.post("/clear_cart");
  return normalizeCart(response.data.data);
};

const cartService = {
  getCart,
  addToCart,
  updateQuantity,
  removeItem,
  clearCart,
};

export default cartService;