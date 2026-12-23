import React from "react";
import ConfirmDialog from "@/components/common/ConfirmDialog";

export default function DeleteDialog({
  open,
  onOpenChange,
  onConfirm,
  itemName = "record",
  description = "This action cannot be undone. The selected item will be permanently removed.",
  confirmDisabled = false,
  error = "",
}) {
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      onConfirm={onConfirm}
      title={`Delete ${itemName}?`}
      description={description}
      confirmLabel="Delete"
      busyLabel="Deleting…"
      busy={confirmDisabled}
      error={error}
    />
  );
}
