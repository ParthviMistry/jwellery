import { apiClient } from "@/services";
import { checkApiResponse } from "@/utils/common";

const metalUrl = "/Metal";

// resource: "types", "colors" or "carats"
export const getMetals = async (resource) => {
  try {
    const response = await apiClient.get(`${metalUrl}/${resource}`);
    return checkApiResponse(response);
  } catch (error) {
    console.error(`Error fetching metal ${resource}:`, error);
    return checkApiResponse(error);
  }
};

export const createMetal = async (resource, metal) => {
  try {
    const response = await apiClient.post(`${metalUrl}/${resource}`, metal);
    return checkApiResponse(response);
  } catch (error) {
    console.error(`Error creating metal ${resource}:`, error);
    return checkApiResponse(error);
  }
};

export const updateMetal = async (resource, id, metal) => {
  try {
    const response = await apiClient.put(
      `${metalUrl}/${resource}/${id}`,
      metal,
    );
    return checkApiResponse(response);
  } catch (error) {
    console.error(`Error updating metal ${resource}:`, error);
    return checkApiResponse(error);
  }
};

export const deleteMetal = async (resource, id) => {
  try {
    // Returns 204 with no body, so there is no response to check.
    await apiClient.delete(`${metalUrl}/${resource}/${id}`);
  } catch (error) {
    console.error(`Error deleting metal ${resource}:`, error);
    return checkApiResponse(error);
  }
};
