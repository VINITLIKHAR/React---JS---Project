import axiosInstance from "../api/axiosInstance";

const getProducts = async ({ page, search, sort, category_id }, signal) => {
    const params = { page };

    if (search) params.search = search;
    if (sort && sort !== "name") params.sort = sort;
    if (category_id) params.category_id = category_id;


    const response = await axiosInstance.get("/get_products", { params, signal });

    return response.data.data;
};

const productService = {
    getProducts,
}

export default productService;