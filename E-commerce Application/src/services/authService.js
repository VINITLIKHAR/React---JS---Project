import axiosInstance from "../api/axiosInstance";

const sendOtp = async (mobile) => {
  const response = await axiosInstance.post("/send_otp", { mobile });
  return response.data.data;
};

const verifyOtp = async ({ mobile, otp }) => {
  const response = await axiosInstance.post("/verify_otp", { mobile, otp });
  return response.data.data;
};

// NEW
const sendRegisterOtp = async ({ name, email, mobile }) => {
  const response = await axiosInstance.post("/register_user", {
    name,
    email,
    mobile,
  });
  return response.data.data;
};

// NEW
const verifyRegisterOtp = async ({ mobile, otp }) => {
  const response = await axiosInstance.post("/register_verify_otp", {
    mobile,
    otp,
  });
  return response.data.data;
};

// NEW
const logout = async () => {
  const response = await axiosInstance.post("/logout_user");
  return response.data;
};

const authService = {
  sendOtp,
  verifyOtp,
  sendRegisterOtp,
  verifyRegisterOtp,
  logout,
};

export default authService;