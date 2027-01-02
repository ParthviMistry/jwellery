import React, { useState } from "react";
import { ArrowLeft, Plus, Star, X } from "lucide-react";
import { Field } from "@/components/common/FormField";
import { ImageDropArea, ImagePreview } from "@/components/common/ImagePicker";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getLinksError, imageHint, isStoredImage, mergeImages } from "@/lib/images";
import { cn } from "@/lib/utils";

function getImageName(image) {
  if (image instanceof File) return image.name;
  return isStoredImage(image) ? "Uploaded image" : image;
}

// Several images, uploaded from the computer or added as links.
//   value, onChange       list of Files, links and saved paths. See lib/images.js.
//   draft, onDraftChange  text in the link box. Before saving, check it with getLinksError and
//                         add it with mergeImages, so a link isn't lost when Add wasn't pressed.
//   ordered               numbers the images and lets them move one place earlier,
//                         instead of marking the first one as the main image
// The page uploads the Files when it saves.
export default function ImageListField({
  id, label, disabled, className, value, onChange, draft, onDraftChange, error, draftError, hint = imageHint, ordered = false,
}) {
  const [fileError, setFileError] = useState("");
  const [addError, setAddError] = useState("");
  const linkError = addError || draftError;

  function addLinks(text) {
    const message = getLinksError(text) || "";
    setAddError(message);
    if (message) return;
    onChange(mergeImages(value, text));
    onDraftChange("");
  }

  // Moves an image to an earlier place.
  function move(index, to) {
    const next = [...value];
    next.splice(to, 0, ...next.splice(index, 1));
    onChange(next);
  }

  return (
    <div className={cn("min-w-0 space-y-4", className)}>
      <Field id={id} label={label} error={fileError || error} hint={hint}>
        <ImageDropArea
          id={id}
          multiple
          disabled={disabled}
          buttonLabel={value.length > 0 ? "Add images" : "Choose images"}
          className="space-y-3"
          onError={setFileError}
          onFiles={(files) => onChange([...value, ...files])}
        >
          {value.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground">No images yet. Drop images here, or choose them.</p>
          ) : (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {value.map((image, index) => (
                <li key={`${index}-${getImageName(image)}`} className="min-w-0 rounded-lg border border-border bg-card p-2">
                  <ImagePreview image={image} alt={`Image ${index + 1}`} className="h-28 w-full" />
                  <p className="mt-2 truncate text-xs text-muted-foreground" title={getImageName(image)}>{getImageName(image)}</p>
                  <div className="mt-1 flex h-8 items-center gap-1">
                    {ordered ? (
                      <Badge variant="outline">{index + 1}</Badge>
                    ) : (
                      index === 0 && <Badge variant="gold">Main</Badge>
                    )}
                    {index > 0 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        disabled={disabled}
                        title={ordered ? "Move earlier" : "Make main image"}
                        aria-label={ordered ? `Move image ${index + 1} earlier` : `Make image ${index + 1} the main image`}
                        onClick={() => move(index, ordered ? index - 1 : 0)}
                      >
                        {ordered ? <ArrowLeft /> : <Star />}
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      disabled={disabled}
                      title="Remove"
                      aria-label={`Remove image ${index + 1}`}
                      className="ml-auto hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => onChange(value.filter((_, itemIndex) => itemIndex !== index))}
                    >
                      <X />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </ImageDropArea>
      </Field>
      <Field
        id={`${id}-link`}
        label="Or paste an image link"
        error={linkError}
        hint="The image stays on the other website. To add several, paste one link per line."
      >
        <div className="flex gap-2">
          <Input
            id={`${id}-link`}
            type="url"
            placeholder="https://example.com/image.png"
            disabled={disabled}
            aria-invalid={linkError ? true : undefined}
            value={draft}
            onChange={(event) => {
              setAddError("");
              onDraftChange(event.target.value);
            }}
            onKeyDown={(event) => {
              if (event.key !== "Enter") return;
              event.preventDefault();
              addLinks(draft);
            }}
            onPaste={(event) => {
              const text = event.clipboardData.getData("text").trim();
              if (!/\n/.test(text)) return;
              event.preventDefault();
              addLinks(text);
            }}
          />
          <Button type="button" variant="outline" disabled={disabled || !draft.trim()} onClick={() => addLinks(draft)}>
            <Plus /> Add
          </Button>
        </div>
      </Field>
    </div>
  );
}
