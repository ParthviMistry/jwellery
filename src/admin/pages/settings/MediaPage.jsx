import React, { useEffect, useMemo, useRef, useState } from "react";
import { useFormik } from "formik";
import { FileVideo, ImagePlus, UploadCloud, X } from "lucide-react";
import { useDropzone } from "react-dropzone";

import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import CommonDialog from "@/components/common/CommonDialog";
import DataTable from "@/components/common/DataTable";
import DeleteDialog from "@/components/common/DeleteDialog";
import ListActions from "@/components/common/ListActions";
import FormDialog from "@/components/common/FormDialog";
import { SelectField, TextareaField } from "@/components/common/FormField";
import PageHeader from "@/components/common/PageHeader";
import { formatDate } from "@/lib/utils";
import { bindField, bindSelect } from "@/lib/form";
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
import { getMediaPlacement, mediaPlacements } from "@/config/mediaPlacements";

const emptyForm = { type: "Image", placement: "", mediaLink: "", mediaPath: "" };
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
  const [selectedFiles, setSelectedFiles] = useState([]);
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
      if (!["Image", "Video"].includes(values.type)) {
        errors.type = "Select a valid media type.";
      }
      if (
        !splitValues(values.mediaLink).length &&
        !splitValues(values.mediaPath).length
      ) {
        errors.mediaLink = "Add at least one media link or media path.";
      }
      if (values.placement && values.type !== "Image") {
        errors.type = "The store pages show images only.";
      }
      if (values.placement && !splitValues(values.mediaLink).length) {
        errors.mediaLink = "Add at least one image link to show on the store page.";
      }
      return errors;
    },
    onSubmit: async (values, { resetForm }) => {
      const isEditing = Boolean(selectedMedia);
      const payload = {
        type: values.type,
        placement: values.placement || null,
        mediaLink: splitValues(values.mediaLink),
        mediaPath: splitValues(values.mediaPath),
      };

      setSaving(true);
      showLoader(
        isEditing ? "Updating media" : "Creating media",
        "Please wait while the media record is saved.",
        null,
        { scope: "dialog", blocking: true },
      );
      try {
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
        setSelectedFiles([]);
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

  const {
    getRootProps,
    getInputProps,
    isDragActive,
    open: openFilePicker,
  } = useDropzone({
    accept:
      formik.values.type === "Image" ? { "image/*": [] } : { "video/*": [] },
    multiple: true,
    noClick: true,
    noKeyboard: true,
    disabled: saving,
    onDrop: (files) => {
      setSelectedFiles((previous) => [...previous, ...files]);
    },
    onDropRejected: () => {
      showToasts(
        "error",
        `Select ${formik.values.type.toLowerCase()} files only.`,
        4000,
      );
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
    setSelectedFiles([]);
    formik.resetForm({ values: emptyForm });
    setActiveDialog("form");
  };

  const openEditDialog = (media) => {
    setSelectedMedia(media);
    setSelectedFiles([]);
    formik.resetForm({
      values: {
        type: media.type ?? "Image",
        placement: media.placement ?? "",
        mediaLink: joinValues(media.mediaLink),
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
    setSelectedFiles([]);
  };

  // Either box can be filled, so the message waits until the form is submitted.
  const mediaError = formik.submitCount > 0 ? formik.errors.mediaLink : undefined;

  return (
    <div className="space-y-3">
      <PageHeader
        title="Media"
        subtitle="Manage image and video links and paths used by your catalog."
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
        description="Select a media type and enter one or more links or paths, one per line."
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
        <div className="md:col-span-2">
          <div
            {...getRootProps({
              className: `rounded-lg border border-dashed p-5 text-center transition-colors ${
                isDragActive
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-primary/60"
              } ${saving ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`,
            })}
          >
            <input {...getInputProps()} />
            {formik.values.type === "Image" ? (
              <ImagePlus className="mx-auto h-6 w-6 text-muted-foreground" />
            ) : (
              <FileVideo className="mx-auto h-6 w-6 text-muted-foreground" />
            )}
            <p className="mt-2 text-sm font-medium">
              {isDragActive
                ? `Drop ${formik.values.type.toLowerCase()} files here`
                : `Drag ${formik.values.type.toLowerCase()} files here`}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Files are selected locally only; this API does not upload
              them. Save an accessible URL or path below.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={openFilePicker}
              disabled={saving}
            >
              <UploadCloud className="mr-2 h-4 w-4" />
              Browse files
            </Button>
          </div>

          {selectedFiles.length > 0 && (
            <ul className="mt-2 space-y-1.5">
              {selectedFiles.map((file, index) => (
                <li
                  key={`${file.name}-${file.lastModified}-${index}`}
                  className="flex items-center justify-between gap-3 rounded-md border border-border px-3 py-2 text-sm"
                >
                  <span className="min-w-0 truncate">
                    {file.name}
                    <span className="ml-2 text-xs text-muted-foreground">
                      {(file.size / 1024).toFixed(1)} KB · not uploaded
                    </span>
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Remove ${file.name}`}
                    onClick={(event) => {
                      event.stopPropagation();
                      setSelectedFiles((previous) =>
                        previous.filter(
                          (_, fileIndex) => fileIndex !== index,
                        ),
                      );
                    }}
                    disabled={saving}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>
        <TextareaField
          id="media-links"
          label="Media Links"
          className="md:col-span-2"
          placeholder={"https://example.com/image.jpg\nhttps://example.com/alternate.jpg"}
          disabled={saving}
          {...bindField(formik, "mediaLink")}
          error={mediaError}
        />
        <TextareaField
          id="media-paths"
          label="Media Paths"
          className="md:col-span-2"
          placeholder={"uploads/image.jpg\nuploads/alternate.jpg"}
          disabled={saving}
          {...bindField(formik, "mediaPath")}
        />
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
