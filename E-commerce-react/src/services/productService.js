import axiosInstance from "../api/axiosInstance";

export const USD_TO_INR = 83; // the API prices are in dollars, we show rupees

// Convert one API product into the shape our pages use
export const mapProduct = (p) => {
  const price = Math.round(p.price * USD_TO_INR);

  return {
    id: p.id,
    name: p.title,
    description: p.description,
    category: p.category,
    brand: p.brand || "",
    price,
    oldPrice: Math.round(price / (1 - p.discountPercentage / 100)),
    discount: Math.round(p.discountPercentage),
    rating: p.rating,
    reviews: p.reviews?.length ?? 0,
    reviewList: p.reviews ?? [],
    stock: p.stock,
    image: p.thumbnail,
    images: p.images?.length ? p.images : [p.thumbnail],
  };
};

// GET https://dummyjson.com/products?limit=8&sortBy=rating&order=desc
export const getProducts = async ({ limit = 12, skip = 0, sortBy, order } = {}) => {
  const { data } = await axiosInstance.get("/products", {
    params: { limit, skip, sortBy, order },
  });
  return { products: data.products.map(mapProduct), total: data.total };
};


// GET https://dummyjson.com/products/search?q=phone
export const searchProducts = async ({ q, limit = 12, skip = 0, sortBy, order } = {}) => {
  const { data } = await axiosInstance.get("/products/search", {
    params: { q, limit, skip, sortBy, order },
  });
  return { products: data.products.map(mapProduct), total: data.total };
};

// GET https://dummyjson.com/products/category/smartphones
export const getProductsByCategory = async (slug, { limit = 12, skip = 0, sortBy, order } = {}) => {
  const { data } = await axiosInstance.get(`/products/category/${slug}`, {
    params: { limit, skip, sortBy, order },
  });
  return { products: data.products.map(mapProduct), total: data.total };
};


// GET https://dummyjson.com/products/1
export const getProductById = async (id) => {
  const { data } = await axiosInstance.get(`/products/${id}`);
  return mapProduct(data);
};