import React, { useEffect, useRef, useState } from "react";
import { useFormik } from "formik";
import { ArrowLeft, PencilLine } from "lucide-react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import DataTable from "@/components/common/DataTable";
import DeleteDialog from "@/components/common/DeleteDialog";
import ImageListField from "@/components/common/ImageListField";
import ListActions from "@/components/common/ListActions";
import {
  SelectField,
  SwitchField,
  TextField,
  TextareaField,
} from "@/components/common/FormField";
import PageHeader from "@/components/common/PageHeader";
import { bindField, bindSelect, focusFirstError } from "@/lib/form";
import { getLinksError, mergeImages } from "@/lib/images";
import { useLoader } from "@/hooks/use-loader";
import { useTableList } from "@/hooks/useTableList";
import { useToast } from "@/hooks/use-toast";
import { getShapes } from "@/services/shapes";
import {
  createStone,
  deleteStone,
  getStones,
  updateStone,
} from "@/services/stones";
import { uploadImages } from "@/services/uploads";
import {
  emptyStoneForm,
  stoneColumns,
  stoneDecimalFields,
  stoneEnumOptions,
  stoneNonNegativeDecimalFields,
  stoneTextFields,
  getAvailability,
} from "@/utils/constant";

const splitLines = (value) =>
  value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

const toOptionalNumber = (value) => (value === "" ? null : Number(value));

const normalizeArray = (values) =>
  (values ?? []).map((value) => value.trim()).filter(Boolean);

const sameValues = (left, right) => {
  const normalizedLeft = normalizeArray(left);
  const normalizedRight = normalizeArray(right);
  return (
    normalizedLeft.length === normalizedRight.length &&
    normalizedLeft.every((value, index) => value === normalizedRight[index])
  );
};

const createMediaInput = (mediaLink, mediaPath) =>
  mediaLink.length || mediaPath.length ? { mediaLink, mediaPath } : null;

const VideoPreview = ({ src }) => {
  const [failed, setFailed] = useState(false);

  if (!src) return null;

  let previewUrl;
  try {
    const url = new URL(src, window.location.origin);
    if (url.protocol === "http:" || url.protocol === "https:") {
      previewUrl = url.href;
    }
  } catch {
    return null;
  }

  if (!previewUrl) return null;

  return (
    <div className="space-y-2 rounded-md border border-border p-3">
      {failed ? (
        <p className="text-sm text-muted-foreground">
          Preview unavailable.{" "}
          <a
            href={previewUrl}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-primary underline"
          >
            Open media link
          </a>
        </p>
      ) : (
        <video
          src={previewUrl}
          controls
          preload="metadata"
          onError={() => setFailed(true)}
          className="max-h-56 w-full rounded"
        >
          Your browser does not support video previews.
        </video>
      )}
      {!failed && (
        <a
          href={previewUrl}
          target="_blank"
          rel="noreferrer"
          className="block truncate text-xs text-muted-foreground underline"
        >
          {src}
        </a>
      )}
    </div>
  );
};

const StonePage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { id: editStoneId } = useParams();
  const isAddPage = location.pathname === "/stone/stone-master/add-stone";
  const isEditPage = Boolean(editStoneId);
  const isFormPage = isAddPage || isEditPage;
  const [stones, setStones] = useState([]);
  const [shapes, setShapes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [activeDialog, setActiveDialog] = useState(null);
  const [selectedStone, setSelectedStone] = useState(null);
  const stockIdInputRef = useRef(null);
  const { showLoader, hideLoader } = useLoader();
  const { showToasts } = useToast();

  const handleError = (error) => {
    showToasts("error", error?.message || "Something went wrong.", 5000, true);
  };

  const joinLines = (values) =>
    Array.isArray(values) ? values.join("\n") : "";

  const stoneToForm = (stone) => ({
    ...emptyStoneForm,
    ...Object.fromEntries([
      ...stoneTextFields.map(([key]) => [key, stone[key] ?? ""]),
      ...stoneDecimalFields.map(([key]) => [
        key,
        stone[key] === null || stone[key] === undefined ? "" : `${stone[key]}`,
      ]),
    ]),
    shapeId: `${stone.shapeId ?? ""}`,
    colorType: stone.colorType ?? "White",
    clarity: stone.clarity ?? "IF",
    growthType: stone.growthType ?? "Natural",
    isAvailable: Boolean(stone.isAvailable),
    description: stone.description ?? "",
    productImages: stone.productImg?.mediaLink ?? [],
    productImgPaths: joinLines(stone.productImg?.mediaPath),
    productVideoLinks: joinLines(stone.productVideo?.mediaLink),
    productVideoPaths: joinLines(stone.productVideo?.mediaPath),
  });

  const formik = useFormik({
    initialValues: emptyStoneForm,
    validate: (values) => {
      const errors = {};
      if (!values.stoneType.trim()) {
        errors.stoneType = "Stone type is required.";
      } else if (values.stoneType.trim().length > 100) {
        errors.stoneType = "Stone type cannot exceed 100 characters.";
      }
      if (!values.stockId.trim()) {
        errors.stockId = "Stock ID is required.";
      } else if (values.stockId.trim().length > 100) {
        errors.stockId = "Stock ID cannot exceed 100 characters.";
      }
      if (!values.shapeId) errors.shapeId = "Select a shape.";

      const colorCodeOptions =
        values.colorType === "White"
          ? stoneEnumOptions.whiteColorCode
          : stoneEnumOptions.fancyColorCode;
      if (!values.colorCode) {
        errors.colorCode = `${
          values.colorType === "White" ? "White" : "Fancy"
        } Color Code is required.`;
      } else if (!colorCodeOptions.includes(values.colorCode)) {
        errors.colorCode = "Select a valid color code.";
      }
      if (values.colorType === "Fancy") {
        if (!values.overtone) {
          errors.overtone = "Fancy Overtone is required.";
        } else if (!stoneEnumOptions.fancyOvertone.includes(values.overtone)) {
          errors.overtone = "Select a valid fancy overtone.";
        }
        if (!values.intensity) {
          errors.intensity = "Fancy Intensity is required.";
        } else if (
          !stoneEnumOptions.fancyIntensity.includes(values.intensity)
        ) {
          errors.intensity = "Select a valid fancy intensity.";
        }
      }

      stoneDecimalFields.forEach(([key, label, required]) => {
        const value = values[key];
        if (required && value === "") {
          errors[key] = `${label} is required.`;
        } else if (
          value !== "" &&
          (!Number.isFinite(Number(value)) ||
            (stoneNonNegativeDecimalFields.has(key) && Number(value) < 0))
        ) {
          errors[key] = `${label} must be a valid number${
            stoneNonNegativeDecimalFields.has(key) ? " zero or greater" : ""
          }.`;
        }
      });
      stoneTextFields.forEach(([key, label, maxLength]) => {
        if (values[key].length > maxLength) {
          errors[key] = `${label} cannot exceed ${maxLength} characters.`;
        }
      });
      if (values.description.length > 4000) {
        errors.description = "Description cannot exceed 4000 characters.";
      }
      const imageError = getLinksError(values.productImageDraft);
      if (imageError) errors.productImageDraft = imageError;
      return errors;
    },
    onSubmit: async (values, { resetForm, setValues }) => {
      const isEditing = Boolean(selectedStone);
      const payload = {
        stoneType: values.stoneType.trim(),
        stockId: values.stockId.trim(),
        lab: values.lab.trim() || null,
        report: values.report.trim() || null,
        shapeId: Number(values.shapeId),
        carat: Number(values.carat),
        colorType: values.colorType,
        colorCode: values.colorCode || null,
        overtone: values.colorType === "Fancy" ? values.overtone || null : null,
        intensity:
          values.colorType === "Fancy" ? values.intensity || null : null,
        clarity: values.clarity,
        cut: values.cut.trim() || null,
        polish: values.polish.trim() || null,
        symmetry: values.symmetry.trim() || null,
        fluorescence: values.fluorescence.trim() || null,
        table: toOptionalNumber(values.table),
        depth: toOptionalNumber(values.depth),
        ratio: toOptionalNumber(values.ratio),
        length: toOptionalNumber(values.length),
        width: toOptionalNumber(values.width),
        rapo: toOptionalNumber(values.rapo),
        percent: toOptionalNumber(values.percent),
        total: toOptionalNumber(values.total),
        certificateLink: values.certificateLink.trim() || null,
        crownAngle: toOptionalNumber(values.crownAngle),
        crownHeight: toOptionalNumber(values.crownHeight),
        pavilionAngle: toOptionalNumber(values.pavilionAngle),
        pavilionHeight: toOptionalNumber(values.pavilionHeight),
        culetSize: values.culetSize.trim() || null,
        girdleName: values.girdleName.trim() || null,
        girdlePercentage: toOptionalNumber(values.girdlePercentage),
        growthType: values.growthType,
        description: values.description.trim() || null,
        isAvailable: values.isAvailable,
      };

      setSaving(true);
      showLoader(
        isEditing ? "Updating stone" : "Creating stone",
        "Please wait while the stone record is saved.",
        null,
        { scope: "dialog", blocking: true },
      );
      try {
        const images = await uploadImages(
          mergeImages(values.productImages, values.productImageDraft),
          "stones",
        );
        // If saving the stone fails below, trying again doesn't upload the images twice.
        setValues({ ...values, productImages: images, productImageDraft: "" });

        const imageInput = createMediaInput(
          images,
          splitLines(values.productImgPaths),
        );
        const videoInput = createMediaInput(
          splitLines(values.productVideoLinks),
          splitLines(values.productVideoPaths),
        );

        if (!selectedStone) {
          payload.productImg = imageInput;
          payload.productVideo = videoInput;
        } else {
          const existingImage = selectedStone.productImg;
          const existingVideo = selectedStone.productVideo;
          const imageUnchanged =
            existingImage &&
            sameValues(imageInput?.mediaLink, existingImage.mediaLink) &&
            sameValues(imageInput?.mediaPath, existingImage.mediaPath);
          const videoUnchanged =
            existingVideo &&
            sameValues(videoInput?.mediaLink, existingVideo.mediaLink) &&
            sameValues(videoInput?.mediaPath, existingVideo.mediaPath);

          if (imageInput && !imageUnchanged) payload.productImg = imageInput;
          if (videoInput && !videoUnchanged) payload.productVideo = videoInput;
          if (existingImage && !imageInput) payload.removeProductImg = true;
          if (existingVideo && !videoInput) payload.removeProductVideo = true;
        }

        const stone = selectedStone
          ? await updateStone(selectedStone.id, payload)
          : await createStone(payload);

        setStones((previous) =>
          selectedStone
            ? previous.map((item) => (item.id === stone.id ? stone : item))
            : [stone, ...previous],
        );
        setActiveDialog(null);
        setSelectedStone(null);
        resetForm({ values: emptyStoneForm });
        list.setPage(1);
        if (isFormPage) navigate("/stone/stone-master");
        showToasts(
          "success",
          isEditing
            ? "Stone updated successfully."
            : "Stone created successfully.",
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
    const loadPageData = async () => {
      setLoading(true);
      try {
        const [stoneResults, shapeResults] = await Promise.all([
          getStones(),
          getShapes(),
        ]);
        if (active) {
          setStones(stoneResults);
          setShapes(shapeResults);
        }
      } catch (error) {
        if (active) handleError(error);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadPageData();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!isEditPage || loading) return;

    const stone = stones.find((item) => `${item.id}` === editStoneId);
    if (!stone) {
      handleError(new Error("Stone not found."));
      navigate("/stone/stone-master", { replace: true });
      return;
    }

    setSelectedStone(stone);
    formik.resetForm({ values: stoneToForm(stone) });
  }, [editStoneId, formik.resetForm, isEditPage, loading, navigate, stones]);

  const list = useTableList({
    rows: stones,
    columns: stoneColumns,
    filters: [
      { id: "shape", label: "Shape", value: (stone) => stone.shapeName },
      { id: "type", label: "Type", value: (stone) => stone.stoneType },
      { id: "clarity", label: "Clarity", value: (stone) => stone.clarity },
      { id: "availability", label: "Availability", value: getAvailability },
    ],
    searchText: (stone) =>
      [stone.lab, stone.report, stone.colorType, stone.growthType].join(" "),
  });

  const openCreatePage = () => {
    setSelectedStone(null);
    formik.resetForm({ values: emptyStoneForm });
    navigate("/stone/stone-master/add-stone");
  };

  const openEditPage = (stone) => {
    setSelectedStone(stone);
    formik.resetForm({ values: stoneToForm(stone) });
    navigate(`/stone/stone-master/edit-stone/${stone.id}`);
  };

  const handleDelete = async () => {
    if (!selectedStone) return;
    setDeleting(true);
    showLoader(
      "Deleting stone",
      "Please wait while the stone record is removed.",
      null,
      { scope: "dialog", blocking: true },
    );
    try {
      await deleteStone(selectedStone.id);
      setStones((previous) =>
        previous.filter((stone) => stone.id !== selectedStone.id),
      );
      setActiveDialog(null);
      setSelectedStone(null);
      showToasts("success", "Stone deleted successfully.", 3000);
    } catch (error) {
      handleError(error);
    } finally {
      setDeleting(false);
      hideLoader();
    }
  };

  const handleCancelForm = () => {
    formik.resetForm({ values: emptyStoneForm });
    setSelectedStone(null);
    navigate("/stone/stone-master");
  };

  const renderTextField = (key, label, maxLength, required = false) => (
    <TextField
      key={key}
      ref={key === "stockId" ? stockIdInputRef : undefined}
      id={`stone-${key}`}
      label={label}
      required={required}
      maxLength={maxLength}
      disabled={saving}
      {...bindField(formik, key)}
    />
  );

  const renderDecimalField = ([key, label, required]) => (
    <TextField
      key={key}
      id={`stone-${key}`}
      label={label}
      required={required}
      type="number"
      min={stoneNonNegativeDecimalFields.has(key) ? "0" : undefined}
      step="any"
      disabled={saving}
      {...bindField(formik, key)}
    />
  );

  const renderEnumSelect = (key, label, options) => (
    <SelectField
      key={key}
      id={`stone-${key}`}
      label={label}
      required
      options={options}
      disabled={saving}
      {...bindSelect(formik, key)}
    />
  );

  const handleColorTypeChange = (colorType) => {
    formik.setValues((previous) => ({
      ...previous,
      colorType,
      colorCode: "",
      overtone: "",
      intensity: "",
    }));
    formik.setFieldTouched("colorCode", false, false);
    formik.setFieldTouched("overtone", false, false);
    formik.setFieldTouched("intensity", false, false);
  };

  const renderLinesField = (key, label, hint, placeholder) => (
    <TextareaField
      id={`stone-${key}`}
      label={label}
      hint={hint}
      placeholder={placeholder}
      disabled={saving}
      {...bindField(formik, key)}
    />
  );

  // Older records can hold storage paths. They are only shown where there are some.
  const renderOldPaths = (key, media) =>
    media?.mediaPath?.length > 0 &&
    renderLinesField(
      key,
      "Old storage path(s)",
      "Saved before uploads were available. Clear this box to remove them.",
    );

  const videoUrl = splitLines(formik.values.productVideoLinks)[0];

  const stoneForm = (
    <form
      onSubmit={(event) => {
        formik.handleSubmit(event);
        focusFirstError(event.currentTarget);
      }}
      className="space-y-6"
      noValidate
    >
      <section className="space-y-3">
        <h3 className="text-sm font-semibold">Identification</h3>
        <div className="grid gap-4 md:grid-cols-3">
          {renderTextField("stockId", "Stock ID", 100, true)}
          {renderTextField("stoneType", "Stone Type", 100, true)}
          <SelectField
            id="stone-shape"
            label="Shape"
            required
            placeholder="Select shape"
            options={shapes.map((shape) => ({
              value: String(shape.id),
              label: shape.name,
            }))}
            disabled={saving}
            {...bindSelect(formik, "shapeId")}
          />
          {renderTextField("lab", "Lab", 50)}
          {renderTextField("report", "Report", 100)}
          {renderEnumSelect(
            "growthType",
            "Growth Type",
            stoneEnumOptions.growthType,
          )}
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-semibold">Grading and dimensions</h3>
        <div className="grid gap-4 md:grid-cols-4">
          {renderDecimalField(stoneDecimalFields[0])}
          <SelectField
            id="stone-colorType"
            label="Color Type"
            required
            options={stoneEnumOptions.colorType}
            disabled={saving}
            value={formik.values.colorType}
            onChange={handleColorTypeChange}
          />
          {renderEnumSelect(
            "colorCode",
            `${formik.values.colorType} Color Code`,
            formik.values.colorType === "White"
              ? stoneEnumOptions.whiteColorCode
              : stoneEnumOptions.fancyColorCode,
          )}
          {formik.values.colorType === "Fancy" && (
            <>
              {renderEnumSelect(
                "overtone",
                "Fancy Overtone",
                stoneEnumOptions.fancyOvertone,
              )}
              {renderEnumSelect(
                "intensity",
                "Fancy Intensity",
                stoneEnumOptions.fancyIntensity,
              )}
            </>
          )}
          {renderEnumSelect("clarity", "Clarity", stoneEnumOptions.clarity)}
          {renderTextField("cut", "Cut", 100)}
          {renderTextField("polish", "Polish", 100)}
          {renderTextField("symmetry", "Symmetry", 100)}
          {renderTextField("fluorescence", "Fluorescence", 100)}
          {stoneDecimalFields.slice(1, 6).map(renderDecimalField)}
          {stoneDecimalFields.slice(9).map(renderDecimalField)}
          {renderTextField("culetSize", "Culet Size", 100)}
          {renderTextField("girdleName", "Girdle Name", 100)}
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-semibold">Pricing and certificate</h3>
        <div className="grid gap-4 md:grid-cols-4">
          {stoneDecimalFields.slice(6, 9).map(renderDecimalField)}
          {renderTextField("certificateLink", "Certificate Link", 2000)}
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-semibold">Product media</h3>
        <div className="grid gap-4">
          <div className="space-y-4 rounded-lg border border-border p-4">
            <ImageListField
              id="stone-images"
              label="Images"
              disabled={saving}
              value={formik.values.productImages}
              onChange={(images) => formik.setFieldValue("productImages", images)}
              draft={formik.values.productImageDraft}
              onDraftChange={(draft) =>
                formik.setFieldValue("productImageDraft", draft)
              }
              draftError={
                formik.submitCount > 0
                  ? formik.errors.productImageDraft
                  : undefined
              }
            />
            {renderOldPaths("productImgPaths", selectedStone?.productImg)}
          </div>
          <div className="space-y-4 rounded-lg border border-border p-4">
            {renderLinesField(
              "productVideoLinks",
              "Video link(s)",
              "Videos can't be uploaded here. Paste one link per line.",
              "https://example.com/video.mp4",
            )}
            {renderOldPaths("productVideoPaths", selectedStone?.productVideo)}
            <VideoPreview key={videoUrl} src={videoUrl} />
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-semibold">Description and availability</h3>
        <TextareaField
          id="stone-description"
          label="Description"
          maxLength={4000}
          disabled={saving}
          inputClassName="min-h-24"
          {...bindField(formik, "description")}
        />
        <SwitchField
          id="stone-isAvailable"
          label="Available"
          hint="Whether this stone can be selected for sale."
          checked={formik.values.isAvailable}
          onChange={(checked) => formik.setFieldValue("isAvailable", checked)}
          disabled={saving}
        />
      </section>

      <div className="sticky bottom-0 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end border-t border-border bg-card py-4">
        <Button
          type="button"
          variant="outline"
          disabled={saving}
          onClick={handleCancelForm}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={saving} className="gap-2">
          <PencilLine className="h-4 w-4" />
          {saving ? "Saving..." : "Save stone"}
        </Button>
      </div>
    </form>
  );

  if (isFormPage) {
    if (isEditPage && (loading || !selectedStone)) {
      return (
        <div className="space-y-4">
          <PageHeader title="Edit Stone" subtitle="Loading stone details..." />
          <Card>
            <CardContent className="p-6 text-sm text-muted-foreground">
              Loading stone details...
            </CardContent>
          </Card>
        </div>
      );
    }

    return (
      <div className="space-y-4">
        <PageHeader
          title={isEditPage ? "Edit Stone" : "Add Stone"}
          subtitle={
            isEditPage
              ? "Update stone identification, grading, dimensions, and product media."
              : "Enter stone identification, grading, dimensions, and optional product media."
          }
          action={
            <Button
              type="button"
              variant="outline"
              onClick={handleCancelForm}
              disabled={saving}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Stone Master
            </Button>
          }
        />
        {!loading && shapes.length === 0 && (
          <p className="rounded-lg border border-border bg-muted/30 p-3 text-sm text-muted-foreground">
            Add a shape in Shape Master before creating a stone.
          </p>
        )}
        <Card>
          <CardContent className="p-6">{stoneForm}</CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <PageHeader
        title="Stone Master"
        subtitle="Manage stones, specifications, shape, certificates, and product media."
        action={
          <ListActions
            list={list}
            exportName="stones"
            addLabel="Add stone"
            onAdd={openCreatePage}
            addDisabled={loading || saving || shapes.length === 0}
          />
        }
      />

      {!loading && shapes.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Add a shape in Shape Master before creating a stone.
        </p>
      )}

      <DataTable
        list={list}
        searchPlaceholder="Search stones"
        loading={loading}
        onEdit={openEditPage}
        onDelete={(stone) => {
          setSelectedStone(stone);
          setActiveDialog("delete");
        }}
      />

      <DeleteDialog
        open={activeDialog === "delete"}
        onOpenChange={(open) => {
          if (!deleting) setActiveDialog(open ? "delete" : null);
        }}
        onConfirm={handleDelete}
        itemName="stone"
        description="This stone will be removed from active inventory."
        confirmDisabled={deleting}
      />
    </div>
  );
};

export default StonePage;
