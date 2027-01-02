// A form holds an image as one of these:
//   File    chosen from the computer, uploaded when the form is saved
//   link    image on another website, saved as it is
//   path    image stored on our side, such as "/api/uploads/shapes/a.png"

// The server accepts the same types and size.
export const imageTypes = ["image/jpeg", "image/png", "image/webp"];
export const MAX_IMAGE_MB = 5;
export const imageHint = `JPG, PNG or WebP, up to ${MAX_IMAGE_MB} MB.`;

export function getImageFileError(file) {
  if (!imageTypes.includes(file.type)) return "Choose a JPG, PNG or WebP image.";
  if (file.size > MAX_IMAGE_MB * 1024 * 1024) return `The image must be ${MAX_IMAGE_MB} MB or smaller.`;
  return "";
}

export const isImageLink = (text) => /^https?:\/\//i.test(text) && URL.canParse(text);

// Some older records hold the image itself as "data:image/…" text.
export const isStoredImage = (value) => typeof value === "string" && /^(\/|data:image\/)/.test(value);

// Checks what was typed as a link. Files and stored images always pass.
export function getImageLinkError(value, maxLength = 2000) {
  if (!value || value instanceof File || isStoredImage(value)) return undefined;
  if (!isImageLink(value)) return "Enter a full link that starts with https://";
  return value.length > maxLength ? `The link can't be longer than ${maxLength} characters.` : undefined;
}

const splitLinks = (text) => text.split(/\r?\n/).map((link) => link.trim()).filter(Boolean);

// The links typed or pasted in a list's link box: one per line.
export const getLinksError = (text) => splitLinks(text).map((link) => getImageLinkError(link)).find(Boolean);
export const mergeImages = (images, text) => [...new Set([...images, ...splitLinks(text)])];
