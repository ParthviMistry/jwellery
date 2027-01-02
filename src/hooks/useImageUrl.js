import { useEffect, useState } from "react";
import { getImageUrl } from "@/utils/common";

// The address to show an image from. "image" is a File, a link or a saved path.
export function useImageUrl(image) {
  const file = image instanceof File ? image : null;
  const [fileUrl, setFileUrl] = useState("");

  useEffect(() => {
    if (!file) {
      setFileUrl("");
      return undefined;
    }
    const url = URL.createObjectURL(file);
    setFileUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return file ? fileUrl : getImageUrl(image);
}
