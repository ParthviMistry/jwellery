import React, { useRef, useState } from "react";
import { ImageOff, ImagePlus, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useImageUrl } from "@/hooks/useImageUrl";
import { getImageFileError, imageTypes } from "@/lib/images";
import { cn } from "@/lib/utils";

// image: a File, a link or a saved path. onFail runs when it can't be loaded.
export function ImagePreview({ image, alt, className, onFail }) {
  const source = useImageUrl(image);
  const [failedSource, setFailedSource] = useState("");
  const failed = Boolean(source) && source === failedSource;

  return (
    <div className={cn("flex items-center justify-center overflow-hidden rounded-lg text-muted-foreground", className)}>
      {source && !failed ? (
        <img
          src={source}
          alt={alt}
          onError={() => {
            setFailedSource(source);
            onFail?.(image);
          }}
          className="h-full w-full object-contain"
        />
      ) : failed ? (
        <ImageOff className="h-8 w-8" aria-label="Image couldn't be loaded" />
      ) : (
        <ImagePlus aria-hidden="true" className="h-8 w-8" />
      )}
    </div>
  );
}

// Box that takes dropped images. The button next to "children" opens the file picker.
//   onFiles   receives the files that passed the checks
//   onError   receives a message, or "" when every file passed
export function ImageDropArea({ id, multiple = false, disabled, buttonLabel, className, onFiles, onError, children, actions }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  function choose(fileList) {
    const files = multiple ? [...fileList] : [...fileList].slice(0, 1);
    if (files.length === 0 || disabled) return;
    onError(files.map(getImageFileError).find(Boolean) || "");
    const accepted = files.filter((file) => !getImageFileError(file));
    if (accepted.length > 0) onFiles(accepted);
  }

  return (
    <div
      className={cn("rounded-lg border border-dashed border-input p-4", dragging && "border-gold bg-gold-soft", className)}
      onDragOver={(event) => {
        event.preventDefault();
        if (!disabled) setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        choose(event.dataTransfer.files);
      }}
    >
      {children}
      <div className="flex flex-wrap justify-center gap-2">
        <Button type="button" variant="outline" size="sm" disabled={disabled} onClick={() => inputRef.current?.click()}>
          <Upload /> {buttonLabel}
        </Button>
        {actions}
      </div>
      <input
        ref={inputRef}
        id={id}
        type="file"
        hidden
        multiple={multiple}
        accept={imageTypes.join(",")}
        disabled={disabled}
        onChange={(event) => {
          choose(event.target.files);
          // Lets the same file be chosen again after it was removed.
          event.target.value = "";
        }}
      />
    </div>
  );
}
