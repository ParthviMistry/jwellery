import * as React from "react";
import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cn } from "@/lib/utils";

const Tabs = TabsPrimitive.Root;

const TabsList = React.forwardRef(({ className, ...props }, ref) => (
  <TabsPrimitive.List
    ref={ref}
    className={cn(
      "flex h-10 max-w-full items-stretch justify-start gap-1 overflow-x-auto border-b border-border text-muted-foreground",
      className
    )}
    {...props}
  />
));
TabsList.displayName = TabsPrimitive.List.displayName;

const TabsTrigger = React.forwardRef(({ className, ...props }, ref) => (
  <TabsPrimitive.Trigger
    ref={ref}
    className={cn(
      "inline-flex items-center justify-center whitespace-nowrap border-b-2 border-transparent px-3 text-sm font-medium transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold disabled:pointer-events-none disabled:opacity-50 data-[state=active]:border-gold data-[state=active]:text-foreground",
      className
    )}
    {...props}
  />
));
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName;

// Grey track with a white active tab. Pass to TabsList; its triggers restyle themselves.
const segmentedTabsClass =
  "inline-flex h-auto w-max gap-0.5 rounded-md border-b-0 bg-foreground/10 p-[3px] text-foreground [&>button]:h-8 [&>button]:rounded [&>button]:border-b-0 [&>button[data-state=active]]:bg-card [&>button[data-state=active]]:shadow-sm";

const TabsContent = React.forwardRef(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    ref={ref}
    className={cn("mt-4 focus-visible:outline-none", className)}
    {...props}
  />
));
TabsContent.displayName = TabsPrimitive.Content.displayName;

export { segmentedTabsClass, Tabs, TabsList, TabsTrigger, TabsContent };
