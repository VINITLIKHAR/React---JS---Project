import axiosInstance from "../api/axiosInstance";
import { USD_TO_INR } from "./productService";

// DummyJSON does not persist POST /carts/add across GET /carts/user/:id, so API-created orders are cached here.
const ORDERS_KEY = "shopzy_orders";

const isNotFound = (err) => /not found/i.test(err.message);

const readStoredOrders = () => {
  try {
    return JSON.parse(localStorage.getItem(ORDERS_KEY)) || [];
  } catch {
    return [];
  }
};

const writeStoredOrders = (orders) => {
  localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
};

// Map an API cart/order payload into our Order shape
export const mapApiOrder = (c) => {
  const items = (c.products || []).map((p) => ({
    id: p.id,
    name: p.title,
    image: p.thumbnail,
    price: Math.round(p.price * USD_TO_INR),
    qty: p.quantity,
  }));

  const subtotal =
    typeof c.total === "number"
      ? Math.round(c.total * USD_TO_INR)
      : items.reduce((sum, i) => sum + i.price * i.qty, 0);
  const shipping = subtotal === 0 || subtotal >= 999 ? 0 : 49;

  return {
    id: `ORD-${String(c.id).padStart(4, "0")}`,
    apiId: c.id,
    persisted: true,
    userId: c.userId,
    status: c.isDeleted ? "Cancelled" : "Delivered",
    date: c.deletedOn || null,
    payment: "",
    shipTo: "",
    items,
    subtotal,
    shipping,
    total: subtotal + shipping,
  };
};

// Save an order created via the checkout API so it stays visible in order history
export const savePlacedOrder = (order) => {
  const existing = readStoredOrders();
  writeStoredOrders([order, ...existing]);
  return order;
};

const getPlacedOrdersForUser = (user) =>
  readStoredOrders().filter((o) => o.email === user.email || o.userId === user.id);

// GET https://dummyjson.com/carts/user/:userId
export const getOrdersByUser = async (userId) => {
  const { data } = await axiosInstance.get(`/carts/user/${userId}`);
  return (data.carts || []).map(mapApiOrder);
};

// GET https://dummyjson.com/carts/:id
export const getOrderById = async (orderId) => {
  const { data } = await axiosInstance.get(`/carts/${orderId}`);
  return mapApiOrder(data);
};

// Cancel an order; only call DELETE /carts/:id when the cart actually exists on the server
export const cancelOrder = async (order) => {
  if (order.persisted && order.apiId) {
    try {
      await axiosInstance.delete(`/carts/${order.apiId}`);
    } catch (err) {
      if (!isNotFound(err)) throw err;
    }
  }

  const updated = readStoredOrders().map((o) =>
    o.id === order.id ? { ...o, status: "Cancelled" } : o
  );
  writeStoredOrders(updated);
  return { ...order, status: "Cancelled" };
};

// All orders of the user: newly placed API orders + historical orders from GET /carts/user/:id
export const getMyOrders = async (user) => {
  let past = [];
  if (user.accessToken) {
    try {
      past = await getOrdersByUser(user.id);
    } catch (err) {
      if (!isNotFound(err)) throw err;
    }
  }

  const placed = getPlacedOrdersForUser(user);
  const placedIds = new Set(placed.map((o) => o.id));
  return [...placed, ...past.filter((o) => !placedIds.has(o.id))];
};
