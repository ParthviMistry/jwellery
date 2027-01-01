import { apiClient } from "@/services";
import { checkApiResponse } from "@/utils/common";

const couponUrl = "/Coupon";

export const getCoupons = async () => {
  try {
    const response = await apiClient.get(`${couponUrl}/GetAllCoupons`);
    return checkApiResponse(response);
  } catch (error) {
    console.error("Error fetching coupons:", error);
    return checkApiResponse(error);
  }
};

export const createCoupon = async (coupon) => {
  try {
    const response = await apiClient.post(`${couponUrl}/AddCoupon`, coupon);
    return checkApiResponse(response);
  } catch (error) {
    console.error("Error creating coupon:", error);
    return checkApiResponse(error);
  }
};

export const updateCoupon = async (id, coupon) => {
  try {
    const response = await apiClient.put(
      `${couponUrl}/UpdateCoupon/${id}`,
      coupon,
    );
    return checkApiResponse(response);
  } catch (error) {
    console.error("Error updating coupon:", error);
    return checkApiResponse(error);
  }
};

export const deleteCoupon = async (id) => {
  try {
    const response = await apiClient.delete(`${couponUrl}/DeleteCoupon/${id}`);
    return checkApiResponse(response);
  } catch (error) {
    console.error("Error deleting coupon:", error);
    return checkApiResponse(error);
  }
};
