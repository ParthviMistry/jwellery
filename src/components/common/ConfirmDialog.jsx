import React from "react";
import CommonDialog from "@/components/common/CommonDialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";

// Asks before an action that can't be undone.
export default function ConfirmDialog({
  open,
  onOpenChange,
  onConfirm,
  title,
  description,
  confirmLabel,
  busyLabel = confirmLabel,
  cancelLabel = "Cancel",
  busy = false,
  error = "",
}) {
  return (
    <CommonDialog
      openDialog={open}
      setOpenDialog={onOpenChange}
      disableClose={busy}
      title={title}
      subheader={description}
      className="max-w-md"
      content={
        <div>
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)} disabled={busy}>{cancelLabel}</Button>
            <Button variant="destructive" onClick={onConfirm} disabled={busy}>{busy ? busyLabel : confirmLabel}</Button>
          </DialogFooter>
        </div>
      }
    />
  );
}
