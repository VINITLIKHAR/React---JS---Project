import { addCart, getCartsByUser } from "./cartService";

// The API cannot store new orders, so orders placed here are also kept in this browser
const ORDERS_KEY = "shopzy_orders";

const readOrders = () => {
  try {
    return JSON.parse(localStorage.getItem(ORDERS_KEY)) || [];
  } catch {
    return [];
  }
};

// Orders placed in this browser by one user (newest first)
export const getOrders = (email) => readOrders().filter((o) => o.email === email);

const saveOrder = (order) => {
  const newOrder = {
    ...order,
    id: "ORD" + Date.now().toString().slice(-8),
    date: new Date().toISOString(),
    status: "Processing",
  };
  localStorage.setItem(ORDERS_KEY, JSON.stringify([newOrder, ...readOrders()]));
  return newOrder;
};

// Place an order: tell the API, then remember it in this browser
export const placeOrder = async ({ user, items, total, payment, shipTo }) => {
  try {
    await addCart({ userId: user.id, items });
  } catch (err) {
    // Accounts made with Sign up do not exist on the server. That is fine, skip it.
    if (!/not found/i.test(err.message)) throw err;
  }

  return saveOrder({
    email: user.email,
    items: items.map(({ id, name, image, price, qty }) => ({ id, name, image, price, qty })),
    total,
    payment,
    shipTo,
  });
};

// All orders of the user: new ones from this browser + old ones from the API
export const getMyOrders = async (user) => {
  let past = [];
  try {
    past = await getCartsByUser(user.id);
  } catch (err) {
    if (!/not found/i.test(err.message)) throw err;
  }
  return [...getOrders(user.email), ...past];
};