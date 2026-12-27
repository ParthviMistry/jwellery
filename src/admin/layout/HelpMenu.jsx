import React, { useState } from "react";
import { BookOpen, CircleHelp, Keyboard } from "lucide-react";
import CommonDialog from "@/components/common/CommonDialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const tips = [
  ["Move around", "Use the menu on the left. On a phone, open it with the menu button at the top."],
  ["Find something", "Search finds pages, products and orders from anywhere."],
  ["See details", "Select a name or number in a list to open its details beside the list."],
  ["Narrow a list", "Use search and filters above a table. Export downloads the rows that match."],
  ["Watch stock", "The bell shows products that are low or out of stock."],
];

const shortcuts = [
  [["/"], "Open search"],
  [["Ctrl", "K"], "Open search, even while typing"],
  [["Esc"], "Close a panel, dialog or menu"],
  [["←", "→"], "Move between tabs"],
];

function Tips() {
  return (
    <dl className="space-y-3 text-sm">
      {tips.map(([title, text]) => (
        <div key={title}>
          <dt className="font-semibold">{title}</dt>
          <dd className="text-muted-foreground">{text}</dd>
        </div>
      ))}
    </dl>
  );
}

function Shortcuts() {
  return (
    <dl className="divide-y divide-border text-sm">
      {shortcuts.map(([keys, action]) => (
        <div key={action} className="flex flex-row-reverse items-center justify-between gap-4 py-2.5">
          <dt className="flex shrink-0 gap-1">
            {keys.map((key) => (
              <kbd key={key} className="min-w-7 rounded border border-border bg-muted px-2 py-0.5 text-center font-sans text-xs font-medium">{key}</kbd>
            ))}
          </dt>
          <dd>{action}</dd>
        </div>
      ))}
    </dl>
  );
}

const topics = {
  tips: { title: "Getting around", icon: BookOpen, content: <Tips /> },
  shortcuts: { title: "Keyboard shortcuts", icon: Keyboard, content: <Shortcuts /> },
};

export default function HelpMenu() {
  const [open, setOpen] = useState(false);
  // Kept after closing so the dialog doesn't go blank while it fades out.
  const [topic, setTopic] = useState("tips");

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" aria-label="Help" title="Help"><CircleHelp className="size-[18px]" /></Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-52">
          <DropdownMenuLabel>Help</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {Object.entries(topics).map(([id, { title, icon: Icon }]) => (
            <DropdownMenuItem key={id} className="gap-2" onSelect={() => { setTopic(id); setOpen(true); }}>
              <Icon className="h-4 w-4" /> {title}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <CommonDialog openDialog={open} setOpenDialog={setOpen} title={topics[topic].title} className="max-w-md" content={topics[topic].content} />
    </>
  );
}
