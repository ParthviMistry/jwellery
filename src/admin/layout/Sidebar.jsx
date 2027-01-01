import React, { useEffect, useState } from "react";
import { ChevronDown, PanelLeft } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import BrandLogo from "@/components/common/BrandLogo";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { navigation, resolveActivePath } from "@/config/navigation";
import { cn } from "@/lib/utils";

const focusRing =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold";
const itemBase = cn(
  "flex h-9 w-full items-center gap-3 rounded-md px-2.5 text-left text-[13.5px] font-medium transition-colors",
  focusRing,
);
const itemIdle = "text-white/75 hover:bg-white/10 hover:text-white";
const itemActive = "bg-gold-sheen font-semibold text-ink focus-visible:ring-white";

const holdsPath = (item, activePath) => item.children?.some((child) => child.to === activePath) ?? false;

function NavLeaf({ item, isActive, onNavigate }) {
  return (
    <Link
      to={item.to}
      onClick={onNavigate}
      aria-current={isActive ? "page" : undefined}
      className={cn(itemBase, isActive ? itemActive : itemIdle)}
    >
      <item.icon className="h-[17px] w-[17px] shrink-0" />
      <span className="truncate">{item.label}</span>
    </Link>
  );
}

function NavGroup({ item, activePath, isOpen, onToggle, onNavigate }) {
  const holdsActive = holdsPath(item, activePath);

  return (
    <div>
      <button
        type="button"
        onClick={() => onToggle(item.label)}
        aria-expanded={isOpen}
        className={cn(itemBase, itemIdle, holdsActive && "text-white")}
      >
        <item.icon className={cn("h-[17px] w-[17px] shrink-0", holdsActive && "text-gold")} />
        <span className="flex-1 truncate">{item.label}</span>
        <ChevronDown
          className={cn("h-3.5 w-3.5 text-white/60 transition-transform duration-200", isOpen && "rotate-180")}
        />
      </button>
      {isOpen && (
        <div className="ml-[18px] space-y-0.5 border-l border-white/20 py-1 pl-3">
          {item.children.map((child) => {
            const isActive = child.to === activePath;
            return (
              <Link
                key={child.to}
                to={child.to}
                onClick={onNavigate}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex h-8 items-center rounded-md px-2.5 text-[13px] transition-colors",
                  focusRing,
                  isActive ? itemActive : itemIdle,
                )}
              >
                <span className="truncate">{child.label}</span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

const railItem = cn("flex h-9 w-10 items-center justify-center rounded-md transition-colors", focusRing);

function RailLeaf({ item, isActive }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Link
          to={item.to}
          aria-label={item.label}
          aria-current={isActive ? "page" : undefined}
          className={cn(railItem, isActive ? itemActive : itemIdle)}
        >
          <item.icon className="h-[18px] w-[18px]" />
        </Link>
      </TooltipTrigger>
      <TooltipContent side="right" sideOffset={8}>{item.label}</TooltipContent>
    </Tooltip>
  );
}

function RailGroup({ item, activePath }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={item.label}
          title={item.label}
          className={cn(
            railItem,
            holdsPath(item, activePath) ? itemActive : itemIdle,
            "data-[state=open]:ring-2 data-[state=open]:ring-inset data-[state=open]:ring-gold",
          )}
        >
          <item.icon className="h-[18px] w-[18px]" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent side="right" align="start" sideOffset={10} className="w-52">
        <DropdownMenuLabel>{item.label}</DropdownMenuLabel>
        {item.children.map((child) => (
          <DropdownMenuItem key={child.to} asChild>
            <Link
              to={child.to}
              aria-current={child.to === activePath ? "page" : undefined}
              className={cn("cursor-pointer", child.to === activePath && "bg-gold-soft font-medium text-gold-deep")}
            >
              {child.label}
            </Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function CollapseButton({ collapsed, onToggle }) {
  const label = collapsed ? "Expand sidebar" : "Collapse sidebar";
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={label}
      aria-expanded={!collapsed}
      title={label}
      className={cn(railItem, "w-9 shrink-0", itemIdle)}
    >
      <PanelLeft className="h-[18px] w-[18px]" />
    </button>
  );
}

export function SidebarContent({ onNavigate, collapsed = false, onToggleCollapsed }) {
  const { pathname } = useLocation();
  const activePath = resolveActivePath(pathname);
  const [openGroups, setOpenGroups] = useState({});

  useEffect(() => {
    const activeGroup = navigation.find((item) => holdsPath(item, activePath));
    if (activeGroup) setOpenGroups((current) => ({ ...current, [activeGroup.label]: true }));
  }, [activePath]);

  const toggleGroup = (label) => setOpenGroups((current) => ({ ...current, [label]: !current[label] }));

  return (
    <div className="flex h-full flex-col overflow-hidden text-white">
      <div
        className={cn(
          "flex shrink-0 items-center",
          collapsed ? "flex-col gap-3 pb-2 pt-3" : "h-16 justify-between gap-2 pl-5 pr-3",
        )}
      >
        <Link to="/" onClick={onNavigate} className={cn("min-w-0 rounded", focusRing)}>
          <BrandLogo compact={collapsed} />
        </Link>
        {onToggleCollapsed && <CollapseButton collapsed={collapsed} onToggle={onToggleCollapsed} />}
      </div>

      <TooltipProvider delayDuration={150}>
        <nav
          aria-label="Main"
          className={cn(
            "flex-1 space-y-0.5 overflow-y-auto overflow-x-hidden pb-4 [--scrollbar-thumb-hover:rgb(255_255_255/0.45)] [--scrollbar-thumb:rgb(255_255_255/0.25)]",
            collapsed ? "flex flex-col items-center px-2 pt-1" : "px-2.5",
          )}
        >
          {navigation.map((item, index) => {
            const startsSection = item.section && item.section !== navigation[index - 1]?.section;
            const isActive = item.to === activePath;
            return (
              <React.Fragment key={item.to || item.label}>
                {startsSection &&
                  (collapsed ? (
                    <span aria-hidden="true" className="!my-2 h-px w-6 bg-white/20" />
                  ) : (
                    <p className="px-2.5 pb-1 pt-4 text-xs font-medium text-white/60">{item.section}</p>
                  ))}
                {collapsed ? (
                  item.children ? (
                    <RailGroup item={item} activePath={activePath} />
                  ) : (
                    <RailLeaf item={item} isActive={isActive} />
                  )
                ) : item.children ? (
                  <NavGroup
                    item={item}
                    activePath={activePath}
                    isOpen={openGroups[item.label] ?? false}
                    onToggle={toggleGroup}
                    onNavigate={onNavigate}
                  />
                ) : (
                  <NavLeaf item={item} isActive={isActive} onNavigate={onNavigate} />
                )}
              </React.Fragment>
            );
          })}
        </nav>
      </TooltipProvider>
    </div>
  );
}

export default function Sidebar({ collapsed, onToggleCollapsed }) {
  return (
    <aside
      className={cn(
        "fixed inset-y-0 z-40 hidden bg-ink transition-[width] duration-200 motion-reduce:transition-none md:block",
        collapsed ? "w-[60px]" : "w-[232px]",
      )}
    >
      <SidebarContent collapsed={collapsed} onToggleCollapsed={onToggleCollapsed} />
    </aside>
  );
}
