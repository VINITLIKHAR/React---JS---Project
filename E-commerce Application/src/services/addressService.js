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

const updateAddress = async ({ id, ...fields }) => {
  const body = { address_id: id, ...fields };

  if ("is_default" in fields) {
    body.is_default = fields.is_default ? 1 : 0;
  }

  const response = await axiosInstance.post("/update_address", body);
  return response.data.data;
};

const deleteAddress = async (id) => {
  await axiosInstance.post("/delete_address", { address_id: id });
};

const addressService = {
  getAddresses,
  saveAddress,
  updateAddress,
  deleteAddress,
};

export default addressService;