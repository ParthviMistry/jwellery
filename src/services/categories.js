import { apiClient } from "@/services";
import { checkApiResponse } from "@/utils/common";

export async function getCategoryItems(resource, params = {}) {
  try {
    const response = await apiClient.get(`/Category/${resource}`, { params });
    return checkApiResponse(response);
  } catch (error) {
    console.error(`Error fetching ${resource}:`, error);
    return checkApiResponse(error);
  }
}

export async function getCategoryItem(resource, id) {
  try {
    const response = await apiClient.get(`/Category/${resource}/${id}`);
    return checkApiResponse(response);
  } catch (error) {
    console.error(`Error fetching ${resource} by ID:`, error);
    return checkApiResponse(error);
  }
}

export async function saveCategoryItem(resource, payload, id) {
  try {
    const response = id
      ? await apiClient.put(`/Category/${resource}/${id}`, payload)
      : await apiClient.post(`/Category/${resource}`, payload);
    return checkApiResponse(response);
  } catch (error) {
    console.error(`Error saving ${resource}:`, error);
    return checkApiResponse(error);
  }
}

export async function deleteCategoryItem(resource, id) {
  try {
    // Returns 204 with no body, so there is no response to check.
    await apiClient.delete(`/Category/${resource}/${id}`);
  } catch (error) {
    console.error(`Error deleting ${resource}:`, error);
    return checkApiResponse(error);
  }
}
