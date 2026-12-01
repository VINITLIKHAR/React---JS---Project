import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../contexts/AuthContext";
import { useCart } from "../contexts/CartContext";

// One place for "add to cart" with login check, toast and errors
// Usage: const { add, busy } = useAddToCart();   await add(product, 2);
const useAddToCart = () => {
  const { user } = useAuth();
  const { addToCart, busy } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  // returns true if the product was added
  const add = async (product, qty = 1) => {
    if (!user) {
      toast("Please login to add items to your cart", { icon: "🔐" });
      navigate("/login", { state: { from: location.pathname + location.search } });
      return false;
    }

    try {
      await addToCart(product, qty);
      toast.success(`${qty > 1 ? `${qty} × ` : ""}${product.name} added to cart`);
      return true;
    } catch (err) {
      toast.error(err.message);
      return false;
    }
  };

  return { add, busy };
};

export default useAddToCart;