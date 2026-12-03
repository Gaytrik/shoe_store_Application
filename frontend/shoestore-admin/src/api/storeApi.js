import storeClient from "./storeClient";

const data = (r) => r.data.data;

// catalog
export const fetchProducts = (params) => storeClient.get("/api/v1/products", { params }).then(data);
export const fetchProduct = (slug) => storeClient.get(`/api/v1/products/${slug}`).then(data);
export const fetchCategories = () => storeClient.get("/api/v1/categories").then(data);
export const fetchBanners = (position) =>
  storeClient.get("/api/v1/banners", { params: { position } }).then(data);

// auth
export const userLogin = (body) => storeClient.post("/api/v1/auth/login", body).then(data);
export const userRegister = (body) => storeClient.post("/api/v1/auth/register", body).then(data);
export const fetchMe = () => storeClient.get("/api/v1/user/profile").then(data);

// cart
export const getCart = () => storeClient.get("/api/v1/user/cart").then(data);
export const addToCart = (body) => storeClient.post("/api/v1/user/cart/items", body).then(data);
export const updateCartItem = (variantId, quantity) =>
  storeClient.put(`/api/v1/user/cart/items/${variantId}`, { quantity }).then(data);
export const removeCartItem = (variantId) =>
  storeClient.delete(`/api/v1/user/cart/items/${variantId}`).then(data);

// wishlist
export const getWishlist = () => storeClient.get("/api/v1/user/wishlist").then(data);
export const addWishlist = (productId) => storeClient.post(`/api/v1/user/wishlist/${productId}`);
export const removeWishlist = (productId) => storeClient.delete(`/api/v1/user/wishlist/${productId}`);

// addresses
export const listAddresses = () => storeClient.get("/api/v1/user/addresses").then(data);
export const createAddress = (body) => storeClient.post("/api/v1/user/addresses", body).then(data);
export const updateAddress = (id, body) => storeClient.put(`/api/v1/user/addresses/${id}`, body).then(data);
export const deleteAddress = (id) => storeClient.delete(`/api/v1/user/addresses/${id}`);

// coupons, checkout, orders
export const fetchAvailableCoupons = (cartTotal) =>
  storeClient.get("/api/v1/coupons/available", { params: { cartTotal } }).then(data);
export const checkoutPreview = (couponCode) =>
  storeClient.post("/api/v1/user/checkout/preview", { couponCode: couponCode || null }).then(data);
export const placeOrder = (body) => storeClient.post("/api/v1/user/orders", body).then(data);
export const listMyOrders = (params) => storeClient.get("/api/v1/user/orders", { params }).then(data);
export const getMyOrder = (id) => storeClient.get(`/api/v1/user/orders/${id}`).then(data);
export const cancelMyOrder = (id) => storeClient.post(`/api/v1/user/orders/${id}/cancel`).then(data);

// payments (Razorpay)
export const createPayment = (orderId) =>
  storeClient.post("/api/v1/user/payments/create", { orderId }).then(data);
export const verifyPayment = (body) =>
  storeClient.post("/api/v1/user/payments/verify", body).then(data);
export const updateProfile = (body) => storeClient.put("/api/v1/user/profile", body).then(data);