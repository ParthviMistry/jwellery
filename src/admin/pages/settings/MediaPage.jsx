import React, { useEffect, useMemo, useRef, useState } from "react";
import { useFormik } from "formik";

import { Select } from "@/components/ui/select";
import CommonDialog from "@/components/common/CommonDialog";
import DataTable from "@/components/common/DataTable";
import DeleteDialog from "@/components/common/DeleteDialog";
import ImageListField from "@/components/common/ImageListField";
import ListActions from "@/components/common/ListActions";
import FormDialog from "@/components/common/FormDialog";
import { SelectField, TextareaField } from "@/components/common/FormField";
import PageHeader from "@/components/common/PageHeader";
import { formatDate } from "@/lib/utils";
import { bindField, bindSelect } from "@/lib/form";
import { getLinksError, mergeImages } from "@/lib/images";
import { useLoader } from "@/hooks/use-loader";
import { useTableList } from "@/hooks/useTableList";
import { useToast } from "@/hooks/use-toast";
import {
  createMedia,
  deleteMedia,
  getMedia,
  updateMedia,
} from "@/services/media";
import { getStones } from "@/services/stones";
import { uploadImages } from "@/services/uploads";
import { getMediaPlacement, mediaPlacements } from "@/config/mediaPlacements";

const emptyForm = {
  type: "Image",
  placement: "",
  images: [],
  imageDraft: "",
  videoLinks: "",
  mediaPath: "",
};
const splitValues = (value) =>
  value
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean);
const joinValues = (values) => (Array.isArray(values) ? values.join("\n") : "");

// Returns { [media ID]: [stone name, ...] }.
const getStonesByMedia = (stones) => {
  const stonesByMedia = {};
  stones.forEach((stone) => {
    [stone.productImgId, stone.productVideoId].filter(Boolean).forEach((id) => {
      (stonesByMedia[id] ??= []).push(stone.stockId || `#${stone.id}`);
    });
  });
  return stonesByMedia;
};

// For example "Home: main banner" or "Stone: VB-102". Blank when the record isn't used.
const getUsageLabel = (media) =>
  [
    getMediaPlacement(media.placement)?.label || media.placement,
    media.stones.length > 0 && `Stone: ${media.stones.join(", ")}`,
  ]
    .filter(Boolean)
    .join("; ");

const mediaColumns = [
  { id: "id", name: "ID", exportOnly: true },
  { id: "type", name: "Type" },
  {
    id: "placement",
    name: "Where it's used",
    value: getUsageLabel,
    render: (media) => getUsageLabel(media) || "—",
  },
  {
    id: "mediaLink",
    name: "Media Links",
    render: (media) => media.mediaLink?.join(", ") || "—",
    cellClassName: "md:max-w-xs md:truncate",
  },
  {
    id: "mediaPath",
    name: "Media Paths",
    render: (media) => media.mediaPath?.join(", ") || "—",
    cellClassName: "md:max-w-xs md:truncate",
  },
  {
    id: "createdAt",
    name: "Created Date",
    render: (media) =>
      media.createdAt
        ? formatDate(media.createdAt)
        : "—",
  },
];

const MediaPage = () => {
  const [mediaItems, setMediaItems] = useState([]);
  const [stonesByMedia, setStonesByMedia] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [activeDialog, setActiveDialog] = useState(null);
  const [selectedMedia, setSelectedMedia] = useState(null);
  const typeInputRef = useRef(null);
  const { showLoader, hideLoader } = useLoader();
  const { showToasts } = useToast();

  const handleError = (error) => {
    showToasts("error", error?.message || "Something went wrong.", 5000, true);
  };

  const formik = useFormik({
    initialValues: emptyForm,
    validate: (values) => {
      const errors = {};
      const isImageType = values.type === "Image";
      if (!["Image", "Video"].includes(values.type)) {
        errors.type = "Select a valid media type.";
      }
      const draftError = isImageType && getLinksError(values.imageDraft);
      if (draftError) errors.imageDraft = draftError;

      const hasImages =
        values.images.length > 0 || Boolean(values.imageDraft.trim());
      const hasLinks = isImageType
        ? hasImages
        : splitValues(values.videoLinks).length > 0;
      if (!hasLinks && !splitValues(values.mediaPath).length) {
        if (isImageType) errors.images = "Add at least one image.";
        else errors.videoLinks = "Add at least one video link.";
      }
      if (values.placement && !isImageType) {
        errors.type = "The store pages show images only.";
      }
      if (values.placement && isImageType && !hasImages) {
        errors.images = "Add at least one image to show on the store page.";
      }
      return errors;
    },
    onSubmit: async (values, { resetForm, setValues }) => {
      const isEditing = Boolean(selectedMedia);
      setSaving(true);
      showLoader(
        isEditing ? "Updating media" : "Creating media",
        "Please wait while the media record is saved.",
        null,
        { scope: "dialog", blocking: true },
      );
      try {
        let mediaLink = splitValues(values.videoLinks);
        if (values.type === "Image") {
          mediaLink = await uploadImages(
            mergeImages(values.images, values.imageDraft),
            "media",
          );
          // If saving the record fails below, trying again doesn't upload the images twice.
          setValues({ ...values, images: mediaLink, imageDraft: "" });
        }
        const payload = {
          type: values.type,
          placement: values.placement || null,
          mediaLink,
          mediaPath: splitValues(values.mediaPath),
        };
        const savedMedia = selectedMedia
          ? await updateMedia(selectedMedia.id, payload)
          : await createMedia(payload);

        setMediaItems((previous) =>
          selectedMedia
            ? previous.map((item) =>
                item.id === savedMedia.id ? savedMedia : item,
              )
            : [savedMedia, ...previous],
        );
        setActiveDialog(null);
        setSelectedMedia(null);
        resetForm({ values: emptyForm });
        list.setPage(1);
        showToasts(
          "success",
          isEditing
            ? "Media updated successfully."
            : "Media created successfully.",
          3000,
        );
      } catch (error) {
        handleError(error);
      } finally {
        setSaving(false);
        hideLoader();
      }
    },
  });

  useEffect(() => {
    let active = true;

    const loadMedia = async () => {
      setLoading(true);
      try {
        const result = await getMedia();
        if (active) setMediaItems(result);
      } catch (error) {
        if (active) handleError(error);
      } finally {
        if (active) setLoading(false);
      }
    };

    const loadStones = async () => {
      try {
        const stones = await getStones();
        if (active) setStonesByMedia(getStonesByMedia(stones));
      } catch {
        if (active)
          showToasts(
            "error",
            "Couldn't load stones, so media used by a stone isn't marked.",
            5000,
            true,
          );
      }
    };

    loadMedia();
    loadStones();
    return () => {
      active = false;
    };
  }, []);

  const rows = useMemo(
    () =>
      mediaItems.map((media) => ({
        ...media,
        stones: stonesByMedia[media.id] ?? [],
      })),
    [mediaItems, stonesByMedia],
  );

  const list = useTableList({
    rows,
    columns: mediaColumns,
    filters: [{ id: "type", label: "Type", value: (media) => media.type }],
  });

  const openCreateDialog = () => {
    setSelectedMedia(null);
    formik.resetForm({ values: emptyForm });
    setActiveDialog("form");
  };

  const openEditDialog = (media) => {
    setSelectedMedia(media);
    formik.resetForm({
      values: {
        type: media.type ?? "Image",
        placement: media.placement ?? "",
        images: media.type === "Video" ? [] : (media.mediaLink ?? []),
        imageDraft: "",
        videoLinks: media.type === "Video" ? joinValues(media.mediaLink) : "",
        mediaPath: joinValues(media.mediaPath),
      },
    });
    setActiveDialog("form");
  };

  const handleDelete = async () => {
    if (!selectedMedia) return;

    setDeleting(true);
    showLoader(
      "Deleting media",
      "Please wait while the media record is removed.",
      null,
      { scope: "dialog", blocking: true },
    );
    try {
      await deleteMedia(selectedMedia.id);
      setMediaItems((previous) =>
        previous.filter((item) => item.id !== selectedMedia.id),
      );
      setActiveDialog(null);
      setSelectedMedia(null);
      showToasts("success", "Media deleted successfully.", 3000);
    } catch (error) {
      handleError(error);
    } finally {
      setDeleting(false);
      hideLoader();
    }
  };

  const closeForm = () => {
    setActiveDialog(null);
    formik.resetForm({ values: emptyForm });
    setSelectedMedia(null);
  };

  const isImage = formik.values.type === "Image";
  // There are several ways to add an image, so messages wait until the form is submitted.
  const showErrors = formik.submitCount > 0;

  return (
    <div className="space-y-3">
      <PageHeader
        title="Media"
        subtitle="Manage the images and videos used by your catalog and store pages."
        action={
          <ListActions
            list={list}
            exportName="media"
            addLabel="Add media"
            onAdd={openCreateDialog}
          />
        }
      />

      <DataTable
        list={list}
        searchPlaceholder="Search media"
        loading={loading}
        onEdit={openEditDialog}
        onDelete={(media) => {
          setSelectedMedia(media);
          setActiveDialog("delete");
        }}
      />

      <FormDialog
        open={activeDialog === "form"}
        onClose={closeForm}
        title={selectedMedia ? "Edit media" : "Add media"}
        description="Upload images or paste links, and choose where they are shown."
        onSubmit={formik.handleSubmit}
        saving={saving}
        initialFocusRef={typeInputRef}
      >
        <SelectField
          ref={typeInputRef}
          id="media-type"
          label="Type"
          required
          className="md:col-span-2"
          placeholder="Select media type"
          options={["Image", "Video"]}
          disabled={saving}
          {...bindSelect(formik, "type")}
        />
        <SelectField
          id="media-placement"
          label="Where is this used?"
          className="md:col-span-2"
          emptyLabel="Not assigned"
          hint={getMediaPlacement(formik.values.placement)?.hint}
          options={mediaPlacements}
          disabled={saving}
          {...bindSelect(formik, "placement")}
        />
        {isImage ? (
          <ImageListField
            id="media-images"
            label="Images"
            className="md:col-span-2"
            ordered
            disabled={saving}
            value={formik.values.images}
            onChange={(images) => formik.setFieldValue("images", images)}
            draft={formik.values.imageDraft}
            onDraftChange={(draft) => formik.setFieldValue("imageDraft", draft)}
            error={showErrors ? formik.errors.images : undefined}
            draftError={showErrors ? formik.errors.imageDraft : undefined}
          />
        ) : (
          <TextareaField
            id="media-video-links"
            label="Video links"
            className="md:col-span-2"
            hint="Videos can't be uploaded here. Paste one link per line."
            placeholder="https://example.com/video.mp4"
            disabled={saving}
            {...bindField(formik, "videoLinks")}
            error={showErrors ? formik.errors.videoLinks : undefined}
          />
        )}
        {selectedMedia?.mediaPath?.length > 0 && (
          <TextareaField
            id="media-paths"
            label="Old storage paths"
            className="md:col-span-2"
            hint="Saved before uploads were available. Clear this box to remove them."
            disabled={saving}
            {...bindField(formik, "mediaPath")}
          />
        )}
      </FormDialog>

      <DeleteDialog
        open={activeDialog === "delete"}
        onOpenChange={(open) => {
          if (!deleting) setActiveDialog(open ? "delete" : null);
        }}
        onConfirm={handleDelete}
        itemName="media"
        description={
          selectedMedia?.placement
            ? "The store page will show its standard photos here instead."
            : "This media record will be removed if it is not assigned to a stone."
        }
        confirmDisabled={deleting}
      />
    </div>
  );
};

export default MediaPage;
