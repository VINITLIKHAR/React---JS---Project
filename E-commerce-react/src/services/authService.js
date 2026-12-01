import axiosInstance from "../api/axiosInstance";
import { mapUser, getUserById } from "./userService";

// POST https://dummyjson.com/auth/login
export const login = async ({ username, password }) => {
  const { data } = await axiosInstance.post("/auth/login", {
    username,
    password,
    expiresInMins: 60,
  });

  // The login answer has only basic info, so we also load the full profile (phone, address...)
  const profile = await getUserById(data.id);
  return { ...profile, accessToken: data.accessToken };
};

// POST https://dummyjson.com/users/add  (the API pretends to save the user)
export const register = async ({ name, username, email, password }) => {
  const [firstName, ...rest] = name.trim().split(" ");
  const { data } = await axiosInstance.post("/users/add", {
    firstName,
    lastName: rest.join(" "),
    username,
    email,
    password,
  });
  return { ...mapUser(data), accessToken: "" };
};