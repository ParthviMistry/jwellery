import React from "react";
import { Eye, MoreHorizontal, Pencil, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

function ActionButton({ icon: Icon, label, title, action, danger }) {
  const props = {
    variant: "ghost",
    size: "icon-sm",
    title,
    "aria-label": label,
    className: cn("text-foreground max-md:size-11", danger && "hover:bg-destructive/10 hover:text-destructive"),
  };
  if (typeof action === "string") {
    return <Button {...props} asChild><Link to={action}><Icon /></Link></Button>;
  }
  return <Button {...props} onClick={action}><Icon /></Button>;
}

// "view" and "edit" take a path or a click handler.
// menu: [{ label, icon, to | onSelect, danger, disabled }] fills the "…" button.
export default function RowActions({ name, view, edit, onDelete, menu = [], children }) {
  return (
    <div className="flex gap-0.5 max-md:justify-end md:-ml-1.5">
      {view && <ActionButton icon={Eye} label={`View ${name}`} title="View" action={view} />}
      {edit && <ActionButton icon={Pencil} label={`Edit ${name}`} title="Edit" action={edit} />}
      {onDelete && <ActionButton icon={Trash2} label={`Delete ${name}`} title="Delete" action={onDelete} danger />}
      {children}
      {menu.length > 0 && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" title="More" aria-label={`More actions for ${name}`} className="text-foreground max-md:size-11">
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-44">
            {menu.map(({ label, icon: Icon, to, onSelect, danger, disabled }) => (
              <DropdownMenuItem
                key={label}
                asChild={Boolean(to)}
                disabled={disabled}
                onSelect={onSelect}
                className={cn("gap-2", danger && "text-destructive focus:text-destructive")}
              >
                {to ? <Link to={to}><Icon className="h-4 w-4" /> {label}</Link> : <><Icon className="h-4 w-4" /> {label}</>}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}
