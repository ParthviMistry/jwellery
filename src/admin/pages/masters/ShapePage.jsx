import React, { useEffect, useRef, useState } from "react";
import { useFormik } from "formik";

import CommonDialog from "@/components/common/CommonDialog";
import DataTable from "@/components/common/DataTable";
import DeleteDialog from "@/components/common/DeleteDialog";
import ListActions from "@/components/common/ListActions";
import FormDialog from "@/components/common/FormDialog";
import { TextField } from "@/components/common/FormField";
import ImageField from "@/components/common/ImageField";
import PageHeader from "@/components/common/PageHeader";
import { bindField } from "@/lib/form";
import { getImageLinkError } from "@/lib/images";
import { useLoader } from "@/hooks/use-loader";
import { useTableList } from "@/hooks/useTableList";
import { useToast } from "@/hooks/use-toast";
import {
  createShape,
  deleteShape,
  getShapes,
  updateShape,
} from "@/services/shapes";
import { uploadImage } from "@/services/uploads";
import { shapeColumns } from "@/utils/constant";

const getFormValues = (shape) => ({
  name: shape?.name ?? "",
  image: shape?.imgPath ?? "",
});

const ShapePage = () => {
  const [shapes, setShapes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [activeDialog, setActiveDialog] = useState(null);
  const [selectedShape, setSelectedShape] = useState(null);
  const nameInputRef = useRef(null);
  const { showLoader, hideLoader } = useLoader();
  const { showToasts } = useToast();

  const handleError = (error) => {
    showToasts("error", error?.message || "Something went wrong.", 5000, true);
  };

  const formik = useFormik({
    initialValues: getFormValues(),
    validate: (values) => {
      const errors = {};
      if (!values.name.trim()) {
        errors.name = "Shape name is required.";
      } else if (values.name.trim().length > 100) {
        errors.name = "Shape name cannot exceed 100 characters.";
      }
      const imageError = getImageLinkError(values.image, 1000);
      if (imageError) errors.image = imageError;
      return errors;
    },
    onSubmit: async (values, { resetForm, setFieldValue }) => {
      const isEditing = Boolean(selectedShape);

      setSaving(true);
      showLoader(
        isEditing ? "Updating shape" : "Creating shape",
        "Please wait while the shape is saved.",
        null,
        { scope: "dialog", blocking: true },
      );
      try {
        const name = values.name.trim();
        let imgPath = values.image || null;
        if (imgPath instanceof File) {
          imgPath = await uploadImage(imgPath, "shapes");
          // If saving the shape fails below, trying again doesn't upload the image twice.
          setFieldValue("image", imgPath);
        }
        const payload = { name, imgPath };
        const shape = selectedShape
          ? await updateShape(selectedShape.id, payload)
          : await createShape(payload);

        setShapes((previous) =>
          selectedShape
            ? previous.map((item) => (item.id === shape.id ? shape : item))
            : [shape, ...previous],
        );
        setActiveDialog(null);
        setSelectedShape(null);
        resetForm();
        list.setPage(1);
        showToasts(
          "success",
          isEditing
            ? "Shape updated successfully."
            : "Shape created successfully.",
          3000,
        );
      } catch (saveError) {
        handleError(saveError);
      } finally {
        setSaving(false);
        hideLoader();
      }
    },
  });

  useEffect(() => {
    let active = true;

    const loadShapes = async () => {
      setLoading(true);
      try {
        const result = await getShapes();
        if (active) setShapes(result);
      } catch (error) {
        if (active) handleError(error);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadShapes();
    return () => {
      active = false;
    };
  }, []);

  const list = useTableList({
    rows: shapes,
    columns: shapeColumns,
  });

  const openCreateDialog = () => {
    setSelectedShape(null);
    formik.resetForm({ values: getFormValues() });
    setActiveDialog("form");
  };

  const openEditDialog = (shape) => {
    setSelectedShape(shape);
    formik.resetForm({ values: getFormValues(shape) });
    setActiveDialog("form");
  };

  const handleDelete = async () => {
    if (!selectedShape) return;

    setDeleting(true);
    showLoader(
      "Deleting shape",
      "Please wait while the shape is removed.",
      null,
      { scope: "dialog", blocking: true },
    );
    try {
      await deleteShape(selectedShape.id);
      setShapes((previous) =>
        previous.filter((shape) => shape.id !== selectedShape.id),
      );
      setActiveDialog(null);
      setSelectedShape(null);
      showToasts("success", "Shape deleted successfully.", 3000);
    } catch (deleteError) {
      handleError(deleteError);
    } finally {
      setDeleting(false);
      hideLoader();
    }
  };

  const closeForm = () => {
    setActiveDialog(null);
    formik.resetForm();
    setSelectedShape(null);
  };

  return (
    <div className="space-y-3">
      <PageHeader
        title="Shape Master"
        subtitle="Manage stone and gemstone shape master data."
        action={
          <ListActions
            list={list}
            exportName="shapes"
            addLabel="Add shape"
            onAdd={openCreateDialog}
            addDisabled={loading || saving}
          />
        }
      />

      <DataTable
        list={list}
        searchPlaceholder="Search shapes"
        loading={loading}
        onEdit={openEditDialog}
        onDelete={(shape) => {
          setSelectedShape(shape);
          setActiveDialog("delete");
        }}
      />

      <FormDialog
        open={activeDialog === "form"}
        onClose={closeForm}
        title={selectedShape ? "Edit shape" : "Add shape"}
        description="Enter the shape name and choose an optional image."
        onSubmit={formik.handleSubmit}
        saving={saving}
        initialFocusRef={nameInputRef}
      >
        <TextField
          ref={nameInputRef}
          id="shape-name"
          label="Name"
          required
          placeholder="e.g. Round"
          maxLength={100}
          disabled={saving}
          {...bindField(formik, "name")}
        />
        <ImageField
          id="shape-image"
          label="Image"
          className="md:col-span-2"
          disabled={saving}
          value={formik.values.image}
          onChange={(image) => formik.setFieldValue("image", image)}
          error={formik.submitCount > 0 ? formik.errors.image : undefined}
        />
      </FormDialog>

      <DeleteDialog
        open={activeDialog === "delete"}
        onOpenChange={(open) => {
          if (!deleting) setActiveDialog(open ? "delete" : null);
        }}
        onConfirm={handleDelete}
        itemName="shape"
        description="This shape will be removed from active records."
        confirmDisabled={deleting}
      />
    </div>
  );
};

export default ShapePage;
