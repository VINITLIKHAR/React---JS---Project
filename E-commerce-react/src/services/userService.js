import axiosInstance from "../api/axiosInstance";

// Convert one API user into the shape our app uses
export const mapUser = (u) => ({
  id: u.id,
  username: u.username,
  email: u.email,
  firstName: u.firstName,
  lastName: u.lastName || "",
  name: `${u.firstName} ${u.lastName || ""}`.trim(),
  image: u.image || "",
  phone: u.phone || "",
  address: u.address?.address || "",
  city: u.address?.city || "",
  pincode: u.address?.postalCode || "",
});

// GET https://dummyjson.com/users/1
export const getUserById = async (id) => {
  const { data } = await axiosInstance.get(`/users/${id}`);
  return mapUser(data);
};

// PUT https://dummyjson.com/users/1  (the API pretends to save the change)
export const updateUser = async (id, { name, phone, address, city, pincode }) => {
  const [firstName, ...rest] = name.trim().split(" ");
  const { data } = await axiosInstance.put(`/users/${id}`, {
    firstName,
    lastName: rest.join(" "),
    phone,
    address: { address, city, postalCode: pincode },
  });
  return data;
};