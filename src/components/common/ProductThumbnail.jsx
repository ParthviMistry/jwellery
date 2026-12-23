import React, { useState } from "react";
import { Gem } from "lucide-react";
import { cn } from "@/lib/utils";

export default function ProductThumbnail({ product, className }) {
  const [failed, setFailed] = useState(false);
  const source = product.images?.[0];

  return (
    <span
      className={cn(
        "flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded bg-gold-soft text-gold-deep",
        className,
      )}
    >
      {source && !failed ? (
        <img src={source} alt="" loading="lazy" onError={() => setFailed(true)} className="h-full w-full object-cover" />
      ) : (
        <Gem className="h-[45%] max-h-10 w-[45%] max-w-10 opacity-70" />
      )}
    </span>
  );
}
