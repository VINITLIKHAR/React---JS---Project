import axiosInstance from "../api/axiosInstance";

const getProfile = async (signal) => {
  const response = await axiosInstance.get("/get_my_profile", { signal });
  return response.data.data;
};

const updateProfile = async ({ name, email, shop_name, gst_number, imageFile }) => {
  const body = new FormData();

  body.append("name", name);
  body.append("email", email);
  body.append("shop_name", shop_name);
  body.append("gst_number", gst_number);

  if (imageFile) {
    body.append("image", imageFile);
  }

  const response = await axiosInstance.post("/update_my_profile", body, {
    headers: { "Content-Type": "multipart/form-data" },
  });

  return response.data.data;
};

const deleteAccount = async () => {
  const response = await axiosInstance.post("/delete_account");
  return response.data;
};

const userService = {
  getProfile,
  updateProfile,
  deleteAccount,
};

export default userService;