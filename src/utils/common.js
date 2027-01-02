export const checkApiResponse = (response) => {
  const apiResponse = response?.response?.data ?? response?.data ?? response;

  if (apiResponse?.success === false) {
    throw new Error(apiResponse.message || "The API request failed.");
  }

  if (apiResponse?.success === true) {
    return apiResponse.data;
  }

  if (response instanceof Error) {
    throw response;
  }

  throw new Error("The API returned an invalid response.");
};

// Uploaded files have paths such as "/api/uploads/shapes/a.png". When the API runs on
// another domain, they have to be loaded from there.
export const getImageUrl = (path) => {
  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || "/api";
  return path?.startsWith("/api/") && /^https?:/.test(apiBaseUrl)
    ? new URL(path, apiBaseUrl).href
    : path;
};
