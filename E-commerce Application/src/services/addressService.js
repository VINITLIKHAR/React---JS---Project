import axiosInstance from "../api/axiosInstance";

const getAddresses = async () => {
  const response = await axiosInstance.get("/get_addresses");
  return response.data.data.addresses ?? [];
};

const saveAddress = async (address) => {
  const response = await axiosInstance.post("/save_address", {
    ...address,
    is_default: address.is_default ? 1 : 0,
  });
  return response.data.data;
};

const addressService = {
  getAddresses,
  saveAddress,
};

export default addressService;