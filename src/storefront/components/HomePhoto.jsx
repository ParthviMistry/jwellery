import React, { useState } from "react";
import { standardHomePhotos } from "@/storefront/data/homePhotos";

// One home page photo. photos comes from useHomePhotos.
export default function HomePhoto({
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
        link && link !== failedLink ? link : standardHomePhotos[placement][index]
      }
      alt={alt}
      onError={() => setFailedLink(link)}
    />
  );
}
