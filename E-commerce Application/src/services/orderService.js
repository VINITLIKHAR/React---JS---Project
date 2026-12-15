import axiosInstance from "../api/axiosInstance";

/* ---------- Checkout (Step 8) ---------- */

const getDeliveryCharge = async ({ pincode, cod }, signal) => {
  const response = await axiosInstance.post(
    "/check_delivery_charge",
    { pincode, cod },
    { signal }
  );

  const couriers = response.data.data?.available_courier_companies ?? [];
  const rates = couriers.map((courier) => Number(courier.rate)).filter(Number.isFinite);

  return {
    charge: rates.length > 0 ? Math.min(...rates) : null,
  };
};

const placeOrder = async ({ addressId, paymentMethod, notes, deliveryCharge }) => {
  const response = await axiosInstance.post("/place_order", {
    address_id: addressId,
    payment_method: paymentMethod,
    notes,
    delivery_charge: deliveryCharge,
  });

  return response.data.data;
};

/* ---------- My Orders (Step 9) ---------- */

const getOrders = async ({ page, status }, signal) => {
  const params = { page };

  if (status) params.status = status;

  const response = await axiosInstance.get("/get_orders", { params, signal });

  return response.data.data;
};

const getOrderById = async (id, signal) => {
  const response = await axiosInstance.get(`/get_order_details/${id}`, { signal });

  return response.data.data;
};

const cancelOrder = async ({ orderId, reason }) => {
  const response = await axiosInstance.post("/cancel_order", {
    order_id: orderId,
    reason,
  });

  return response.data.data;
};

const orderService = {
  getDeliveryCharge,
  placeOrder,
  getOrders,
  getOrderById,
  cancelOrder,
};

export default orderService;