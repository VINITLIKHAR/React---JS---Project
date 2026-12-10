import axiosInstance from "../api/axiosInstance";

const getProductById = async (id, signal) => {
  const response = await axiosInstance.get(`/get_product_detail_no_auth/${id}`, {
    signal,
  });

  return response.data.data;
};

const productDetailService = {
  getProductById,
};

export default productDetailService;