import apiClient from "@/services";
import { getApiError } from "@/services/purchases";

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
  products: () => request({ url: "/Product/GetProducts", params: { includeInactive: false } }),
  category: (resource) => request({ url: `/Category/${encodeURIComponent(resource)}` }),
  cities: () => request({ url: "/City/GetAllCities" }),
  registerCustomer: (payload) =>
    request({ url: "/UserMaster/AddUserMaster", method: "post", data: payload }),
};
