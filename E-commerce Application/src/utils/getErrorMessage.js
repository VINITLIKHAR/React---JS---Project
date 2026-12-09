const getErrorMessage = (error) =>
  error.response?.data?.message ||
  "Something went wrong. Please check your connection and try again.";

export default getErrorMessage;