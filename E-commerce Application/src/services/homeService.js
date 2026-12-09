import axiosInstance from "../api/axiosInstance";

const getHomeData = async () => {
  const response = await axiosInstance.get("/get_home_data_no_auth");
  return response.data.data;
};

const homeService = {
  getHomeData,
};

export default homeService;