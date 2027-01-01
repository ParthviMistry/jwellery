import React, { useState } from "react";
import { standardPhotos } from "@/storefront/data/standardPhotos";

// One photo the admin can change on the Media page. photos comes from usePlacedPhotos.
export default function PlacedPhoto({
  photos,
  placement,
  index = 0,
  alt = "",
  ...props
}) {
  const [failedLink, setFailedLink] = useState("");
  // Nothing is shown while loading, so the standard photo doesn't flash before the chosen one.
  if (!photos) return <img {...props} alt="" style={{ visibility: "hidden" }} />;

  const link = photos[placement]?.[index];
  return (
    <img
      {...props}
      src={
        link && link !== failedLink ? link : standardPhotos[placement][index]
      }
      alt={alt}
      onError={() => setFailedLink(link)}
    />
  );
}
