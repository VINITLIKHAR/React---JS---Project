import axiosInstance from "../api/axiosInstance";

/**
 * Saare Products ke API calls yahan hain (UI / Redux ko API details nahi pata hoti).
 * All Products API calls live here (UI / Redux never touch URLs directly).
 */

// GET /products | /products/search?q= | /products/category/:slug  (+ limit, skip, sortBy, order)
export const getProducts = async ({
  limit = 12,
  skip = 0,
  q = "",
  category = "",
  sortBy = "",
  order = "asc",
} = {}) => {
  // Search + category saath me: DummyJSON combine nahi karta,
  // isliye us category ke saare products laakar yahin filter karte hain.
  if (q && category) {
    const p = { limit: 0 }; // limit=0 ka matlab saare
    if (sortBy) {
      p.sortBy = sortBy;
      p.order = order;
    }
    const { data } = await axiosInstance.get(`/products/category/${category}`, { params: p });
    const needle = q.toLowerCase();
    const matched = data.products.filter(
      (item) =>
        item.title.toLowerCase().includes(needle) ||
        (item.description || "").toLowerCase().includes(needle) ||
        (item.brand || "").toLowerCase().includes(needle) ||
        (item.tags || []).some((t) => t.toLowerCase().includes(needle)),
    );
    return {
      products: matched.slice(skip, skip + limit),
      total: matched.length,
      skip,
      limit,
    };
  }

  let url = "/products";
  if (q) url = "/products/search";
  else if (category) url = `/products/category/${category}`;

  const params = { limit, skip };
  if (q) params.q = q;
  if (sortBy) {
    params.sortBy = sortBy;
    params.order = order;
  }

  const { data } = await axiosInstance.get(url, { params });
  return data; // { products, total, skip, limit }
};

// GET /products/categories
export const getCategories = async () => {
  const { data } = await axiosInstance.get("/products/categories");
  return data; // [{ slug, name, url }]
};

// GET /products/:id
export const getProductById = async (id) => {
  const { data } = await axiosInstance.get(`/products/${id}`);
  return data;
};

// POST /products/add   (fake: server me save nahi hota / not really saved)
export const createProduct = async (payload) => {
  const { data } = await axiosInstance.post("/products/add", payload);
  return data;
};

// PUT /products/:id    (fake)
export const editProduct = async (id, payload) => {
  const { data } = await axiosInstance.put(`/products/${id}`, payload);
  return data;
};

// DELETE /products/:id (fake)
export const removeProduct = async (id) => {
  const { data } = await axiosInstance.delete(`/products/${id}`);
  return data;
};
