import { createContext, useCallback, useContext, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "./AuthContext";
import {
  addToCart,
  clearCart,
  fetchCart,
  removeFromCart,
  updateCartQuantity,
} from "../redux/cartSlice";

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const { cart, status, error, updating } = useSelector((state) => state.cart);

  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchCart());
    }
  }, [dispatch, isAuthenticated]);

  const refreshCart = useCallback(() => dispatch(fetchCart()), [dispatch]);

  const addItem = useCallback(
    async (productId, quantity = 1) => {
      if (!isAuthenticated) {
        toast.error("Please login to add items to your cart");
        navigate("/login", { state: { from: location } });
        return false;
      }

      try {
        await dispatch(addToCart({ productId, quantity })).unwrap();
        toast.success("Added to cart");
        return true;
      } catch (message) {
        toast.error(message);
        return false;
      }
    },
    [dispatch, isAuthenticated, navigate, location]
  );

  const updateQuantity = useCallback(
    async (cartId, quantity) => {
      try {
        await dispatch(updateCartQuantity({ cartId, quantity })).unwrap();
        return true;
      } catch (message) {
        toast.error(message);
        return false;
      }
    },
    [dispatch]
  );

  const removeItem = useCallback(
    async (cartId) => {
      try {
        await dispatch(removeFromCart(cartId)).unwrap();
        toast.success("Removed from cart");
        return true;
      } catch (message) {
        toast.error(message);
        return false;
      }
    },
    [dispatch]
  );

  const emptyCart = useCallback(async () => {
    try {
      await dispatch(clearCart()).unwrap();
      toast.success("Cart cleared");
      return true;
    } catch (message) {
      toast.error(message);
      return false;
    }
  }, [dispatch]);

  const value = useMemo(
    () => ({
      cart,
      status,
      error,
      updating,
      totalQuantity: cart.total_quantity,
      refreshCart,
      addItem,
      updateQuantity,
      removeItem,
      emptyCart,
    }),
    [cart, status, error, updating, refreshCart, addItem, updateQuantity, removeItem, emptyCart]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error("useCart must be used inside <CartProvider>");
  }

  return context;
};