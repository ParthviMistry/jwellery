---
name: image-upload
description: Use when adding, changing, or debugging an image field in an admin form, or when showing a saved image in the admin or storefront. Covers uploading from the computer, pasting an image link, previews, and image URLs.
---

# Image Upload

Every admin image field lets the user upload a file or paste a link. Reuse the parts below. Do not build another picker, and do not put client images in `public/`.

## Image values

| Value | Meaning | On save |
|---|---|---|
| `File` | chosen from the computer | uploaded, then the returned path is saved |
| `https://…` | image on another website | saved as it is, never copied |
| `/api/uploads/…` | image already uploaded | kept as it is |

Some older records hold `data:image/…` text. Keep showing it, but do not create new ones.

## Parts to reuse

- `src/components/common/ImageField.jsx`: one image (shape, category, subcategory, brand).
- `src/components/common/ImageListField.jsx`: several images (product, stone, media). The first is the main image; pass `ordered` when the order matters instead.
- `src/components/common/ProductThumbnail.jsx`: small image in a table or summary.
- `src/services/uploads.js`: `uploadImage(file, folder)` for one `File`, `uploadImages(images, folder)` for a mixed list.
- `src/lib/images.js`: allowed types, size limit, and link checks.
- `src/hooks/useImageUrl.js`: address of a `File`, link or saved path.
- `getImageUrl` in `src/utils/common.js`: address of a saved path or link. Use it wherever a saved image is shown, because the API may be on another domain.

## Saving a form

1. Check links first: `getImageLinkError` for one image, `getLinksError(draft)` for a list.
2. Upload on Save, not when the file is chosen, so a cancelled form leaves no file behind.
3. For a list, upload `mergeImages(images, draft)`, so a link typed without pressing Add is not lost.
4. Put the returned paths back in the form state before saving the record, so trying again does not upload twice.
5. Save the record with the returned paths.

See `ShapePage.jsx` for one image and `ProductForm.jsx` for a list.

## Rules

- JPG, PNG or WebP, up to 5 MB. The server enforces the same limits, so change both together.
- Folders: `shapes`, `products`, `categories`, `subcategories`, `brands`, `stones`, `media`. A new one must also be added to `UploadFolders` in the backend.
- Stone and media images go in `mediaLink`. `mediaPath` holds older values only.
- Videos are links only.

The backend side is described in `src/SkillFiles/14-Image-Upload.md` in the backend repository.

## Check

Run `npm run build`. With the backend running, try upload, link, edit and remove, and check the image where the storefront shows it.
