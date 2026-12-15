export const formatPrice = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);

export const getDiscountPercent = (price, mrp) => {
  if (!mrp || mrp <= price) {
    return 0;
  }

  return Math.round(((mrp - price) / mrp) * 100);
};

export const formatDate = (value, withTime = false) => {
  if (!value) return "";

  const date = new Date(String(value).replace(" ", "T"));

  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime && { hour: "numeric", minute: "2-digit" }),
  }).format(date);
};

const ORDER_STATUS_INFO = {
  pending: { label: "Pending", color: "warning" },
  confirmed: { label: "Confirmed", color: "info" },
  processing: { label: "Processing", color: "primary" },
  out_for_delivery: { label: "Out for delivery", color: "primary" },
  delivered: { label: "Delivered", color: "success" },
  cancelled: { label: "Cancelled", color: "danger" },
  refunded: { label: "Refunded", color: "secondary" },
};

export const getOrderStatus = (status) =>
  ORDER_STATUS_INFO[status] ?? {
    label: status
      ? status.charAt(0).toUpperCase() + status.slice(1).replace(/_/g, " ")
      : "Unknown",
    color: "secondary",
  };

const PAYMENT_METHODS = {
  cod: "Cash on Delivery",
  online: "Online payment",
};

export const formatPaymentMethod = (method) => PAYMENT_METHODS[method] ?? method ?? "";

