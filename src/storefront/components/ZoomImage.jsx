import React, { useRef, useState } from "react";
import { ZoomIn } from "lucide-react";
import { FALLBACK_PRODUCT_IMAGE } from "@/storefront/utils/formatters";

// Photo that magnifies the spot under the mouse. onOpen runs on a click, a tap, Enter or Space.
function ZoomImage({ src, alt, onOpen }) {
  const imageRef = useRef(null);
  const [zoomed, setZoomed] = useState(false);

  function onPointerMove(event) {
    if (event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * 100;
    const y = ((event.clientY - box.top) / box.height) * 100;
    // Set directly on the image, so moving the mouse doesn't render the component again.
    imageRef.current.style.transformOrigin = `${x}% ${y}%`;
    setZoomed(true);
  }

  return (
    <button
      type="button"
      className={`zoom-image ${zoomed ? "zoomed" : ""}`}
      aria-label={`View ${alt} full screen`}
      aria-haspopup="dialog"
      onPointerMove={onPointerMove}
      onPointerLeave={() => setZoomed(false)}
      onClick={() => {
        setZoomed(false);
        onOpen();
      }}
    >
      {/* The key gives each photo a new <img>, so one that failed to load doesn't affect the next.
          The button stays, and keeps the focus when the full-screen photos close. */}
      <img
        key={src}
        ref={imageRef}
        src={src}
        alt={alt}
        draggable={false}
        onError={(event) => {
          event.currentTarget.onerror = null;
          event.currentTarget.src = FALLBACK_PRODUCT_IMAGE;
        }}
      />
      <ZoomIn className="zoom-image-hint" size={18} aria-hidden="true" />
    </button>
  );
}

export default ZoomImage;
