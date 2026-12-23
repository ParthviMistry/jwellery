import React from "react";
import CommonDialog from "@/components/common/CommonDialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { focusFirstError } from "@/lib/form";

// Add and edit dialog: title, two-column field grid, error message, Cancel and Save.
// Validation belongs to the page. Pass messages to the fields through their "error" prop.
export default function FormDialog({
  open,
  onClose,
  title,
  description,
  onSubmit,
  saving = false,
  error,
  submitLabel = "Save",
  submitDisabled = false,
  initialFocusRef,
  className,
  children,
}) {
  function handleSubmit(event) {
    onSubmit(event);
    focusFirstError(event.currentTarget);
  }

  return (
    <CommonDialog
      openDialog={open}
      setOpenDialog={(next) => !next && onClose()}
      disableClose={saving}
      title={title}
      subheader={description}
      initialFocusRef={initialFocusRef}
      className={className}
      content={
        <form onSubmit={handleSubmit} noValidate>
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <div className="grid gap-4 md:grid-cols-2">{children}</div>
          <DialogFooter className="mt-6">
            <Button type="button" variant="outline" onClick={onClose} disabled={saving}>Cancel</Button>
            <Button type="submit" disabled={saving || submitDisabled}>{saving ? "Saving…" : submitLabel}</Button>
          </DialogFooter>
        </form>
      }
    />
  );
}
