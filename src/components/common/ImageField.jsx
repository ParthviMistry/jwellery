import React, { useRef, useState } from "react";
import { Trash2 } from "lucide-react";
import { Field, TextField } from "@/components/common/FormField";
import { ImageDropArea, ImagePreview } from "@/components/common/ImagePicker";
import { Button } from "@/components/ui/button";
import { imageHint, isStoredImage } from "@/lib/images";
import { cn } from "@/lib/utils";

// One image, uploaded from the computer or added as a link.
//   value      a File, a link, a saved path, or "" for no image. See lib/images.js.
//   onChange   receives the new value
//   error      message about the link, from getImageLinkError
// The page uploads a File when it saves.
export default function ImageField({ id, label, disabled, className, value, onChange, error }) {
  // The image the record had before a link was typed, so clearing the link brings it back.
  const stored = useRef(isStoredImage(value) ? value : "");
  const [link, setLink] = useState(typeof value === "string" && !isStoredImage(value) ? value : "");
  const [fileError, setFileError] = useState("");
  const [failedImage, setFailedImage] = useState(null);

  const isFile = value instanceof File;
  // "link" stays in the box while the value moves on, such as after a file is chosen.
  const shownLink = value && value === link.trim() ? link : "";

  function getCaption() {
    if (!value) return "Drop an image here, or choose one.";
    if (isFile) return value.name;
    if (value === failedImage) return "This image couldn't be loaded.";
    return shownLink ? "Image from link" : "Current image";
  }

  function clear() {
    stored.current = "";
    setLink("");
    setFileError("");
    onChange("");
  }

  return (
    <div className={cn("min-w-0 space-y-4", className)}>
      <Field id={id} label={label} error={fileError} hint={imageHint}>
        <ImageDropArea
          id={id}
          disabled={disabled}
          buttonLabel={value ? "Change image" : "Choose image"}
          className="flex flex-col items-center gap-3"
          onError={setFileError}
          onFiles={([file]) => {
            setLink("");
            onChange(file);
          }}
          actions={
            value && (
              <Button type="button" variant="ghost" size="sm" disabled={disabled} onClick={clear}>
                <Trash2 /> Remove
              </Button>
            )
          }
        >
          <ImagePreview image={value} alt={`${label} preview`} className="h-32 w-32" onFail={setFailedImage} />
          <p className="max-w-full truncate text-sm text-muted-foreground">{getCaption()}</p>
        </ImageDropArea>
      </Field>
      <TextField
        id={`${id}-link`}
        type="url"
        label="Or paste an image link"
        placeholder="https://example.com/image.png"
        hint="The image stays on the other website. If it's removed there, it won't show here."
        disabled={disabled}
        error={error}
        value={shownLink}
        onChange={(event) => {
          const text = event.target.value;
          if (isStoredImage(value)) stored.current = value;
          setLink(text);
          setFileError("");
          onChange(text.trim() || stored.current);
        }}
      />
    </div>
  );
}
