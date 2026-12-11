import axiosInstance from "../api/axiosInstance";

const getProducts = async ({ page, search, sort, category_id }, signal) => {
  const params = { page };

  if (search) params.search = search;
  if (sort && sort !== "name") params.sort = sort;
  if (category_id) params.category_id = category_id;

  const response = await axiosInstance.get("/get_product_list_no_auth", {
    params,
    signal,
  });

  return response.data.data;
};

const getProductById = async (id, signal) => {
  const response = await axiosInstance.get(`/get_product_detail_no_auth/${id}`, {
    signal,
  });

  return response.data.data;
};

const productService = {
  getProducts,
  getProductById,
};

export default productService;