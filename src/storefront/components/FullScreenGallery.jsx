import React from "react";
import Lightbox from "yet-another-react-lightbox";
import Zoom from "yet-another-react-lightbox/plugins/zoom";
import "yet-another-react-lightbox/styles.css";

// Full-screen photos: swipe or use the arrows to change photo; pinch, double-tap or scroll to zoom.
function FullScreenGallery({ images, name, open, index, onIndexChange, onClose }) {
  const single = images.length < 2;
  return (
    <Lightbox
      open={open}
      close={onClose}
      index={index}
      slides={images.map((src, i) => ({ src, alt: `${name} view ${i + 1}` }))}
      plugins={[Zoom]}
      // Lets photos zoom past their own size, which most need on a large screen.
      zoom={{ maxZoomPixelRatio: 3, scrollToZoom: true }}
      carousel={{ finite: single }}
      render={single ? { buttonPrev: () => null, buttonNext: () => null } : undefined}
      controller={{ closeOnBackdropClick: true }}
      on={{ view: ({ index: current }) => onIndexChange(current) }}
    />
  );
}

export default FullScreenGallery;
