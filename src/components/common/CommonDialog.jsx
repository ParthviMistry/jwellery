import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { LoaderSurface } from "@/hooks/use-loader";

export default function CommonDialog({
  title,
  header,
  subheader,
  onClose,
  setOpenDialog,
  openDialog,
  content,
  initialFocusRef,
  className = "",
  disableClose = false,
}) {
  const handleOpenChange = (open) => {
    if (!open && disableClose) return;

    setOpenDialog(open);
    if (!open) onClose?.();
  };

  return (
    <Dialog open={openDialog} onOpenChange={handleOpenChange}>
      <DialogContent
        // Lets an open calendar extend past the edge of a dialog that doesn't scroll.
        className={`w-[calc(100%-2rem)] max-w-xl has-[[data-overflow-dialog]]:overflow-visible ${className}`}
        onEscapeKeyDown={(event) => {
          // Escape in an open calendar closes the calendar, not the dialog.
          if (event.target.closest?.('[data-slot="popover-content"]')) event.preventDefault();
        }}
        onOpenAutoFocus={(event) => {
          if (initialFocusRef?.current) {
            event.preventDefault();
            initialFocusRef.current.focus({ preventScroll: true });
          }
        }}
      >
        {" "}
        <LoaderSurface scope="dialog" />
        <DialogHeader>
          {header && (
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {header}
            </p>
          )}
          <DialogTitle>{title}</DialogTitle>
          <div className="h-px w-full bg-border" aria-hidden="true" />
          {subheader && <DialogDescription>{subheader}</DialogDescription>}
        </DialogHeader>
        {content}
      </DialogContent>
    </Dialog>
  );
}
