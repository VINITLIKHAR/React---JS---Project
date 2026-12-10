import axiosInstance from "../api/axiosInstance";

const getCategories = async () => {
  const response = await axiosInstance.get("/get_category_list_no_auth");
  return response.data.data;
};

const categoryService = {
  getCategories,
};

export default categoryService;