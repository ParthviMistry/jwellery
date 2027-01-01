import apiClient from "@/services";
import { getCategoryItems } from "@/services/categories";
import { getPlacedMedia } from "@/services/media";
import { getApiError, getProducts } from "@/services/purchases";

// Uses the same API client and base URL as the admin.
async function request(config) {
  try {
    const { data: body } = await apiClient(config);
    if (body?.success === false) throw new Error(body.message || "Request failed.");
    return body?.data ?? body;
  } catch (error) {
    throw new Error(getApiError(error));
  }
}

export const api = {
  products: async () => {
    try {
      return await getProducts();
    } catch (error) {
      throw new Error(getApiError(error));
    }
  },
  category: (resource) => getCategoryItems(resource),
  placedMedia: () => getPlacedMedia(),
  // payload: { code, items: [{ productId, quantity }] }
  applyCoupon: (payload) =>
    request({ url: "/Coupon/ApplyCoupon", method: "post", data: payload }),
  cities: () => request({ url: "/City/GetAllCities" }),
  loginCustomer: (payload) =>
    request({ url: "/UserMaster/LoginUserMaster", method: "post", data: payload }),
  cart: (userMasterId) =>
    request({ url: `/CartDetail/GetCartDetailsByUserMasterId/${userMasterId}` }),
  // payload: { userMasterId, productId, quantity }. Adds to the quantity already in the cart.
  addCartDetail: (payload) =>
    request({ url: "/CartDetail/AddCartDetail", method: "post", data: payload }),
  // payload: { userMasterId, quantity }
  updateCartDetail: (id, payload) =>
    request({ url: `/CartDetail/UpdateCartDetail/${id}`, method: "put", data: payload }),
  deleteCartDetail: (id, userMasterId) =>
    request({
      url: `/CartDetail/DeleteCartDetail/${id}`,
      method: "delete",
      params: { userMasterId },
    }),
  wishlist: (userMasterId) =>
    request({ url: `/Wishlist/GetWishlistsByUserMasterId/${userMasterId}` }),
  // payload: { userMasterId, productId }
  addWishlist: (payload) =>
    request({ url: "/Wishlist/AddWishlist", method: "post", data: payload }),
  deleteWishlist: (id, userMasterId) =>
    request({
      url: `/Wishlist/DeleteWishlist/${id}`,
      method: "delete",
      params: { userMasterId },
    }),
  registerCustomer: (payload) =>
    request({ url: "/UserMaster/AddUserMaster", method: "post", data: payload }),
};
