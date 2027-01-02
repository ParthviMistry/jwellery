import { apiClient } from "@/services";
import { checkApiResponse } from "@/utils/common";

// folder: "shapes", "products", "categories", "subcategories", "brands", "stones" or "media"
// Returns the path to save on the record.
export const uploadImage = async (file, folder) => {
  const formData = new FormData();
  formData.append("file", file);
  try {
    const response = await apiClient.post(
      `/Upload/UploadImage/${folder}`,
      formData,
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    return checkApiResponse(response);
  } catch (error) {
    console.error("Error uploading image:", error);
    return checkApiResponse(error);
  }
};

// Uploads the new files in a list of images and keeps the saved paths and links as they are.
export const uploadImages = (images, folder) =>
  Promise.all(
    images.map((image) =>
      image instanceof File ? uploadImage(image, folder) : image,
    ),
  );
