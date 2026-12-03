import axiosInstance from "../api/axiosInstance";
import { getProductById, USD_TO_INR } from "./productService";
import { getUserById } from "./userService";
import { mapApiOrder, savePlacedOrder } from "./orderService";

const isNotFound = (err) => /not found/i.test(err.message);

export const calculateShipping = (subtotal) => (subtotal === 0 || subtotal >= 999 ? 0 : 49);

const mapCheckoutProductsFromCartApi = (products = []) =>
  products.map((p) => {
    const price = Math.round(p.price * USD_TO_INR);
    return {
      id: p.id,
      name: p.title,
      image: p.thumbnail,
      price,
      qty: p.quantity,
    };
  });

const verifyItemsWithProductApi = async (items) => {
  const apiProducts = await Promise.all(items.map((item) => getProductById(item.id)));
  const verifiedItems = items.map((item, idx) => {
    const product = apiProducts[idx];
    return {
      id: product.id,
      name: product.name,
      image: product.image,
      price: product.price,
      qty: item.qty,
    };
  });
  const subtotal = verifiedItems.reduce((sum, i) => sum + i.price * i.qty, 0);
  return { items: verifiedItems, subtotal };
};

const previewItemsWithApi = async (user, items) => {
  if (user.accessToken) {
    try {
      const { data } = await axiosInstance.post("/carts/add", {
        userId: user.id,
        products: items.map((i) => ({ id: i.id, quantity: i.qty })),
      });
      return {
        apiCartId: data.id,
        items: mapCheckoutProductsFromCartApi(data.products),
        subtotal: Math.round(data.total * USD_TO_INR),
      };
    } catch (err) {
      if (!isNotFound(err)) throw err;
    }
  }

  // Accounts created via Sign up have no accessToken and are not persisted on DummyJSON; verify products via /products/:id API.
  const verified = await verifyItemsWithProductApi(items);
  return { apiCartId: null, ...verified };
};

// Load fresh delivery profile and API-verified order summary for Checkout
export const getCheckoutDetails = async (user, items) => {
  const deliveryPromise = user.accessToken
    ? getUserById(user.id).catch((err) => {
        if (!isNotFound(err)) throw err;
        return user;
      })
    : Promise.resolve(user);

  const [profile, preview] = await Promise.all([
    deliveryPromise,
    previewItemsWithApi(user, items),
  ]);

  const shipping = calculateShipping(preview.subtotal);

  return {
    delivery: {
      name: profile.name || user.name || "",
      phone: profile.phone || "",
      address: profile.address || "",
      city: profile.city || "",
      pincode: profile.pincode || "",
    },
    summary: {
      apiCartId: preview.apiCartId,
      items: preview.items,
      subtotal: preview.subtotal,
      shipping,
      total: preview.subtotal + shipping,
    },
  };
};

// Place an order through the API and record the API order response for order history
export const placeOrder = async ({ user, items, payment, delivery }) => {
  const shipTo = `${delivery.name}, ${delivery.address}, ${delivery.city} - ${delivery.pincode}`;

  let apiOrder = null;
  if (user.accessToken) {
    try {
      const { data } = await axiosInstance.post("/carts/add", {
        userId: user.id,
        products: items.map((i) => ({ id: i.id, quantity: i.qty })),
      });
      apiOrder = mapApiOrder(data);
    } catch (err) {
      if (!isNotFound(err)) throw err;
    }
  }

  if (!apiOrder) {
    const { items: verifiedItems, subtotal } = await verifyItemsWithProductApi(items);
    const shipping = calculateShipping(subtotal);
    apiOrder = {
      id: `ORD-${Date.now().toString().slice(-6)}`,
      apiId: null,
      userId: user.id,
      items: verifiedItems,
      subtotal,
      shipping,
      total: subtotal + shipping,
      status: "Processing",
    };
  }

  const order = {
    ...apiOrder,
    // DummyJSON returns a simulated non-persisted id (209) for POST /carts/add; suffix keeps each placed order unique.
    id: apiOrder.apiId ? `ORD-${apiOrder.apiId}-${Date.now().toString().slice(-4)}` : apiOrder.id,
    persisted: false,
    userId: user.id,
    email: user.email,
    date: new Date().toISOString(),
    status: "Processing",
    payment,
    shipTo,
  };

  return savePlacedOrder(order);
};
