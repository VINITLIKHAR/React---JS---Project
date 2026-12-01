import { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "./AuthContext";
import { addCart } from "../services/cartService";

const CartContext = createContext(null);

const EMPTY_CART = { cartId: null, items: [] };
const storageKey = (userId) => `shopzy_cart_${userId}`; // every user has his own cart

const loadCart = (userId) => {
  if (!userId) return EMPTY_CART;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey(userId)));
    if (!saved) return EMPTY_CART;
    return {
      cartId: null,
      items: (saved.items || []).filter((i) => typeof i.price === "number"),
    };
  } catch {
    return EMPTY_CART;
  }
};

// The demo API does not keep carts, so it can answer "not found". We accept that, but nothing else.
const ignoreNotFound = (err) => {
  if (!/not found/i.test(err.message)) throw err;
};

export const CartProvider = ({ children }) => {
  const { user } = useAuth();
  const userId = user?.id;

  const [owner, setOwner] = useState(userId);
  const [cart, setCart] = useState(() => loadCart(userId)); // { cartId, items: [{ id, name, price, image, qty }] }
  const [busy, setBusy] = useState(false); // true while a request is running

  // Someone else logged in (or out)? Load that person's cart.
  if (owner !== userId) {
    setOwner(userId);
    setCart(loadCart(userId));
  }

  // Keep a copy in the browser, so the cart is still there after refresh
  useEffect(() => {
    if (userId) localStorage.setItem(storageKey(userId), JSON.stringify(cart));
  }, [cart, userId]);

  // EVERY cart change goes through here: sync non-empty carts with the demo API, then save locally.
  // Note: DummyJSON's /carts/add only simulates creation (returns a non-persisted id like 209),
  // so calling PUT/DELETE /carts/209 afterwards always 404s. Accounts created via Sign up also
  // have no accessToken and do not exist on the server.
  const change = async (nextItems) => {
    if (!user) throw new Error("Please login to use the cart");

    setBusy(true);
    try {
      if (nextItems.length > 0 && user.accessToken) {
        await addCart({ userId: user.id, items: nextItems }).catch(ignoreNotFound);
      }

      setCart({ cartId: null, items: nextItems });
    } finally {
      setBusy(false);
    }
  };

  const addToCart = (product, qty = 1) => {
    if (typeof product?.price !== "number") throw new Error("addToCart needs the whole product, not only its id");

    const exists = cart.items.some((i) => i.id === product.id);
    const next = exists
      ? cart.items.map((i) => (i.id === product.id ? { ...i, qty: i.qty + qty } : i))
      : [...cart.items, { id: product.id, name: product.name, price: product.price, image: product.image, qty }];
    return change(next);
  };

  const updateQty = (productId, qty) =>
    change(cart.items.map((i) => (i.id === productId ? { ...i, qty: Math.max(1, qty) } : i)));

  const removeFromCart = (productId) => change(cart.items.filter((i) => i.id !== productId));

  const clearCart = () => change([]);

  const cartItems = cart.items;
  const count = cartItems.reduce((sum, i) => sum + i.qty, 0);
  const subtotal = cartItems.reduce((sum, i) => sum + i.price * i.qty, 0);
  const shipping = subtotal === 0 || subtotal >= 999 ? 0 : 49;
  const total = subtotal + shipping;

  return (
    <CartContext.Provider
      value={{ cartItems, busy, count, subtotal, shipping, total, addToCart, updateQty, removeFromCart, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useCart = () => useContext(CartContext);