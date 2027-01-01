import React, { useEffect, useRef, useState } from "react";
import { useFormik } from "formik";
import { toast } from "sonner";
import DataTable from "@/components/common/DataTable";
import DeleteDialog from "@/components/common/DeleteDialog";
import FormDialog from "@/components/common/FormDialog";
import { SelectField, SwitchField, TextField } from "@/components/common/FormField";
import ListActions from "@/components/common/ListActions";
import PageHeader from "@/components/common/PageHeader";
import StatusBadge from "@/components/common/StatusBadge";
import { useTableList } from "@/hooks/useTableList";
import { bindField, bindSelect } from "@/lib/form";
import { formatDate } from "@/lib/utils";
import {
  createMetal,
  deleteMetal,
  getMetals,
  updateMetal,
} from "@/services/metals";
import { statusFilter } from "@/utils/constant";

const getTypeName = (record) => record.metalTypeName || "Not set";

// List, add, edit and delete for one metal master.
//   resource  API list name: "types", "colors" or "carats"
//   fields    required fields: { key, label, placeholder, maxLength }
//             isMetalType turns a field into a metal type list
export default function MetalMasterPage({ resource, title, subtitle, fields }) {
  const [records, setRecords] = useState([]);
  const [metalTypes, setMetalTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const firstInputRef = useRef(null);
  const itemName = title.toLowerCase();
  const hasMetalType = fields.some((field) => field.isMetalType);

  const getFormValues = (record) => ({
    ...Object.fromEntries(
      fields.map(({ key }) => [key, String(record?.[key] ?? "")]),
    ),
    isActive: record?.isActive ?? true,
  });

  const formik = useFormik({
    initialValues: getFormValues(),
    validate: (values) =>
      Object.fromEntries(
        fields
          .filter(({ key }) => !values[key].trim())
          .map(({ key, label }) => [key, `${label} is required.`]),
      ),
    onSubmit: save,
  });

  const list = useTableList({
    rows: records,
    columns: [
      { id: "id", name: "ID", exportOnly: true },
      ...fields.map(({ key, label, isMetalType }) =>
        isMetalType
          ? { id: key, name: label, value: getTypeName }
          : { id: key, name: label },
      ),
      {
        id: "isActive",
        name: "Status",
        value: statusFilter.value,
        render: (record) => <StatusBadge isActive={record.isActive} />,
      },
      {
        id: "createdAt",
        name: "Created Date",
        render: (record) => formatDate(record.createdAt),
      },
    ],
    filters: [
      ...(hasMetalType
        ? [{ id: "metalType", label: "Metal type", value: getTypeName }]
        : []),
      statusFilter,
    ],
  });

  async function loadRecords() {
    setLoading(true);
    setLoadError("");
    try {
      const [items, types] = await Promise.all([
        getMetals(resource),
        hasMetalType ? getMetals("types") : [],
      ]);
      setRecords(items);
      setMetalTypes(types);
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRecords();
  }, []);

  function openForm(record = null) {
    setSelected(record);
    setSaveError("");
    formik.resetForm({ values: getFormValues(record) });
    setDialogOpen(true);
  }

  async function save(values) {
    const payload = { isActive: values.isActive };
    fields.forEach(({ key, isMetalType }) => {
      payload[key] = isMetalType ? Number(values[key]) : values[key].trim();
    });

    setSaving(true);
    setSaveError("");
    try {
      const saved = selected
        ? await updateMetal(resource, selected.id, payload)
        : await createMetal(resource, payload);
      setRecords((current) =>
        selected
          ? current.map((item) => (item.id === saved.id ? saved : item))
          : [saved, ...current],
      );
      setDialogOpen(false);
      toast.success(`${title} ${selected ? "updated" : "added"}.`);
    } catch (error) {
      setSaveError(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    setDeleting(true);
    setDeleteError("");
    try {
      await deleteMetal(resource, toDelete.id);
      setRecords((current) =>
        current.filter((item) => item.id !== toDelete.id),
      );
      setToDelete(null);
      toast.success(`${title} deleted.`);
    } catch (error) {
      setDeleteError(error.message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-4">
      <PageHeader
        title={title}
        subtitle={subtitle}
        action={
          <ListActions
            list={list}
            exportName={itemName.replaceAll(" ", "-")}
            addLabel={`Add ${itemName}`}
            onAdd={() => openForm()}
            addDisabled={loading}
          />
        }
      />

      <DataTable
        list={list}
        searchPlaceholder={`Search ${itemName}`}
        loading={loading}
        error={loadError}
        onRetry={loadRecords}
        onEdit={openForm}
        onDelete={(record) => {
          setDeleteError("");
          setToDelete(record);
        }}
      />

      <FormDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        title={`${selected ? "Edit" : "Add"} ${itemName}`}
        description="Fill in the details and save the changes."
        onSubmit={formik.handleSubmit}
        saving={saving}
        error={saveError}
        initialFocusRef={firstInputRef}
      >
        {fields.map(
          ({ key, label, placeholder, maxLength, isMetalType }, index) => {
            const props = {
              ref: index === 0 ? firstInputRef : undefined,
              id: `metal-${key}`,
              label,
              required: true,
              placeholder,
              disabled: saving,
            };
            return isMetalType ? (
              <SelectField
                key={key}
                {...props}
                className="md:col-span-2"
                options={metalTypes
                  .filter(
                    (type) =>
                      type.isActive || String(type.id) === formik.values[key],
                  )
                  .map((type) => ({ value: String(type.id), label: type.name }))}
                {...bindSelect(formik, key)}
              />
            ) : (
              <TextField
                key={key}
                {...props}
                maxLength={maxLength}
                {...bindField(formik, key)}
              />
            );
          },
        )}
        <SwitchField
          id="metal-active"
          label="Active"
          hint="Turn off to keep the record without using it."
          className="md:col-span-2"
          disabled={saving}
          checked={formik.values.isActive}
          onChange={(checked) => formik.setFieldValue("isActive", checked)}
        />
      </FormDialog>

      <DeleteDialog
        open={Boolean(toDelete)}
        onOpenChange={(open) => !open && !deleting && setToDelete(null)}
        onConfirm={confirmDelete}
        itemName={itemName}
        description={`${toDelete?.name} will be removed from the list.`}
        confirmDisabled={deleting}
        error={deleteError}
      />
    </div>
  );
}
