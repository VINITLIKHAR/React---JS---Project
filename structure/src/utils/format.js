export const formatPrice = (value = 0) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(value);

// Discount lagne ke baad final price / price after discount
export const finalPrice = (price = 0, discount = 0) =>
  Math.round(price * (1 - discount / 100) * 100) / 100;

export const formatDate = (iso) =>
  iso
    ? new Date(iso).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";

export const prettyCategory = (slug = "") =>
  slug
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

// 1200 -> 1.2K, 3654 -> 3.7K
export const formatCompact = (n = 0) =>
  new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n);
