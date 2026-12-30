import React, { useState } from "react";
import { validateFields } from "@/lib/form";
import { formatDate } from "@/lib/utils";
import { useTableList } from "@/hooks/useTableList";
import ListActions from "@/components/common/ListActions";
import FormDialog from "@/components/common/FormDialog";
import { DateField, SwitchField, TextField, TextareaField } from "@/components/common/FormField";
import PageHeader from "@/components/common/PageHeader";
import DeleteDialog from "@/components/common/DeleteDialog";
import StatusBadge from "@/components/common/StatusBadge";
import DataTable from "@/components/common/DataTable";

const getStatus = (row) => (row.isActive ?? true ? "Active" : "Inactive");

export default function MasterPage({
  title,
  subtitle,
  resourceLabel = "record",
  initialData = [],
  columns = [],
  formFields = [],
  filters = [],
  dateOf,
}) {
  const [records, setRecords] = useState(initialData);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [errors, setErrors] = useState({});
  const [formState, setFormState] = useState(() => ({ isActive: true }));

  function resetForm() {
    setFormState({ isActive: true });
    setErrors({});
    setSelectedItem(null);
  }

  function openCreateDialog() {
    resetForm();
    setDialogOpen(true);
  }

  function openEditDialog(item) {
    setErrors({});
    setSelectedItem(item);
    setFormState({ ...item, isActive: item.isActive ?? true });
    setDialogOpen(true);
  }

  function openDeleteDialog(item) {
    setSelectedItem(item);
    setDeleteOpen(true);
  }

  function handleFieldChange(key, value) {
    setFormState((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  }

  function handleSave(event) {
    event.preventDefault();
    const fieldErrors = validateFields(formFields, formState);
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) return;

    if (selectedItem) {
      setRecords((prev) =>
        prev.map((item) =>
          item.id === selectedItem.id
            ? { ...item, ...formState, updatedAt: new Date().toISOString() }
            : item,
        ),
      );
    } else {
      const nextId = `ID-${String(Date.now()).slice(-6)}`;
      setRecords((prev) => [
        {
          ...formState,
          id: nextId,
          createdAt: new Date().toISOString(),
          isActive: formState.isActive ?? true,
        },
        ...prev,
      ]);
    }

    setDialogOpen(false);
    resetForm();
  }

  function handleDelete() {
    if (!selectedItem) return;
    setRecords((prev) => prev.filter((item) => item.id !== selectedItem.id));
    setDeleteOpen(false);
    setSelectedItem(null);
  }

  // Pages with their own status column get "Active" here to avoid two "Status" headers.
  const hasStatusColumn = columns.some((column) => column.key === "status");

  const tableColumns = [
    ...columns,
    {
      key: "isActive",
      title: hasStatusColumn ? "Active" : "Status",
      value: getStatus,
      render: (row) => <StatusBadge isActive={row.isActive ?? true} />,
    },
    {
      key: "createdAt",
      title: "Created Date",
      render: (row) => (row.createdAt ? formatDate(row.createdAt) : "—"),
    },
  ];

  const list = useTableList({
    rows: records,
    columns: tableColumns,
    filters: [
      ...filters,
      { id: "status", label: hasStatusColumn ? "Active" : "Status", value: getStatus, options: ["Active", "Inactive"] },
    ],
    dateOf,
  });

  return (
    <div className="space-y-3">
      <PageHeader
        title={title}
        subtitle={subtitle}
        action={
          <ListActions
            list={list}
            exportName={title.toLowerCase().replaceAll(" ", "-")}
            addLabel={`Add ${resourceLabel}`}
            onAdd={openCreateDialog}
          />
        }
      />

      <DataTable
        list={list}
        searchPlaceholder={`Search ${title.toLowerCase()}`}
        onEdit={openEditDialog}
        onDelete={openDeleteDialog}
      />

      <FormDialog
        open={dialogOpen}
        onClose={() => {
          setDialogOpen(false);
          resetForm();
        }}
        title={selectedItem ? `Edit ${resourceLabel}` : `Add ${resourceLabel}`}
        description="Fill in the required values and save the changes."
        onSubmit={handleSave}
      >
        {formFields.map((field) => {
          const props = {
            id: `field-${field.key}`,
            label: field.label,
            required: field.required,
            placeholder: field.placeholder,
            error: errors[field.key],
            className: field.fullWidth ? "md:col-span-2" : undefined,
            value: formState[field.key] ?? "",
            onChange: (event) => handleFieldChange(field.key, event.target.value),
          };
          if (field.type === "date") {
            return <DateField key={field.key} {...props} onChange={(value) => handleFieldChange(field.key, value)} />;
          }
          return field.type === "textarea"
            ? <TextareaField key={field.key} {...props} />
            : <TextField key={field.key} type={field.type || "text"} {...props} />;
        })}
        <SwitchField
          id="field-isActive"
          label="Active"
          hint="Enable or disable this record."
          className="md:col-span-2"
          checked={formState.isActive ?? true}
          onChange={(checked) => handleFieldChange("isActive", checked)}
        />
      </FormDialog>

      <DeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        onConfirm={handleDelete}
        itemName={resourceLabel}
      />
    </div>
  );
}
