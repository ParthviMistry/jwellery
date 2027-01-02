import { useEffect, useState } from "react";
import { api } from "@/storefront/services/api";
import { getImageUrl } from "@/utils/common";

// Links the admin has set for storefront photos, as { placement: [link, ...] }.
// null while loading, and {} when they can't be loaded.
export function usePlacedPhotos() {
  const [photos, setPhotos] = useState(null);

  useEffect(() => {
    let alive = true;
    api
      .placedMedia()
      .then((records) =>
        Object.fromEntries(
          records.map((record) => [
            record.placement,
            record.mediaLink.map(getImageUrl),
          ]),
        ),
      )
      .catch(() => ({}))
      .then((links) => alive && setPhotos(links));
    return () => {
      alive = false;
    };
  }, []);

  return photos;
}
