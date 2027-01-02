import React, { useState } from "react";
import { Gem } from "lucide-react";
import { useImageUrl } from "@/hooks/useImageUrl";
import { cn } from "@/lib/utils";

export default function ProductThumbnail({ product, className }) {
  const [failedSource, setFailedSource] = useState("");
  const source = useImageUrl(product.images?.[0]);

  return (
    <span
      className={cn(
        "flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded bg-gold-soft text-gold-deep",
        className,
      )}
    >
      {source && source !== failedSource ? (
        <img src={source} alt="" loading="lazy" onError={() => setFailedSource(source)} className="h-full w-full object-cover" />
      ) : (
        <Gem className="h-[45%] max-h-10 w-[45%] max-w-10 opacity-70" />
      )}
    </span>
  );
}
