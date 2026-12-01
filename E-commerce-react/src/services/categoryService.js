import axiosInstance from "../api/axiosInstance";

// The API gives only { slug, name, url }. We add an icon and colours for our cards.
const icons = {
  beauty: "💄",
  fragrances: "🌸",
  furniture: "🛋️",
  groceries: "🛒",
  "home-decoration": "🏠",
  "kitchen-accessories": "🍳",
  laptops: "💻",
  "mens-shirts": "👔",
  "mens-shoes": "👞",
  "mens-watches": "⌚",
  "mobile-accessories": "🔌",
  motorcycle: "🏍️",
  "skin-care": "🧴",
  smartphones: "📱",
  "sports-accessories": "🏏",
  sunglasses: "🕶️",
  tablets: "📲",
  tops: "👚",
  vehicle: "🚗",
  "womens-bags": "👜",
  "womens-dresses": "👗",
  "womens-jewellery": "💍",
  "womens-shoes": "👠",
  "womens-watches": "⌚",
};

const palette = [
  ["#6366f1", "#8b5cf6"],
  ["#ec4899", "#f43f5e"],
  ["#f59e0b", "#f97316"],
  ["#d946ef", "#a855f7"],
  ["#10b981", "#059669"],
  ["#0ea5e9", "#2563eb"],
];

const mapCategory = (c, index) => ({
  slug: c.slug,
  name: c.name,
  icon: icons[c.slug] || "🛍️",
  colors: palette[index % palette.length],
});

// GET https://dummyjson.com/products/categories
export const getCategories = async () => {
  const { data } = await axiosInstance.get("/products/categories");
  return data.map(mapCategory);
};