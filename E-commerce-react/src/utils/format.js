// ₹2499 -> "₹2,499"
export const formatPrice = (n) => "₹" + n.toLocaleString("en-IN");
