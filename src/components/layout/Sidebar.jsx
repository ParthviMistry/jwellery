import React, { useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { navigation } from "@/config/navigation";
import { useClientTheme } from "@/context/ClientThemeContext";

const itemBase =
  "relative flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold";
const itemIdle = "text-white/65 hover:bg-white/5 hover:text-white";
const itemActive = "bg-white/10 text-white";

function NavItem({ item, onNavigate, isOpen, onToggle }) {
  const { pathname } = useLocation();

  if (item.children) {
    const hasActiveChild = item.children.some((child) => pathname === child.to);

    return (
      <div>
        <button
          type="button"
          onClick={() => onToggle(item.label)}
          aria-expanded={isOpen}
          className={cn(itemBase, itemIdle, hasActiveChild && "text-white")}
        >
          {item.icon && <item.icon className={cn("h-[18px] w-[18px] shrink-0", hasActiveChild ? "text-gold" : "text-white/45")} />}

          <span className="flex-1">{item.label}</span>

          <ChevronDown
            className={cn(
              "h-3.5 w-3.5 text-white/50 transition-transform duration-300",
              isOpen && "rotate-180",
            )}
          />
        </button>

        <div
          className={cn(
            "ml-[21px] overflow-hidden border-l border-white/10 pl-3 transition-all duration-300 ease-out",
            isOpen ? "max-h-80 opacity-100" : "invisible max-h-0 opacity-0",
          )}
        >
          <div className="space-y-1 pt-1">
            {item.children.map((child) => (
              <NavLink
                key={child.to}
                to={child.to}
                end
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    "flex items-center rounded-lg px-3 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold",
                    isActive ? "bg-white/10 font-medium text-white" : itemIdle,
                  )
                }
              >
                {child.label}
              </NavLink>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <NavLink
      to={item.to}
      end={item.end}
      onClick={onNavigate}
      className={({ isActive }) =>
        cn(
          itemBase,
          isActive ? itemActive : itemIdle,
        )
      }
    >
      {({ isActive }) => (
        <>
          <item.icon
            className={cn("h-[18px] w-[18px] shrink-0", isActive ? "text-gold" : "text-white/45")}
          />

          <span>{item.label}</span>
        </>
      )}
    </NavLink>
  );
}

export function SidebarContent({ onNavigate }) {
  const { pathname } = useLocation();
  const { selectedTheme } = useClientTheme();
  const [expandedGroups, setExpandedGroups] = useState(() =>
    Object.fromEntries(
      navigation
        .filter((item) => item.children)
        .map((item, index) => [item.label, index === 0]),
    ),
  );

  useEffect(() => {
    const activeGroup = navigation.find((item) =>
      item.children?.some((child) => pathname === child.to || pathname.startsWith(`${child.to}/`)),
    );
    if (activeGroup) {
      setExpandedGroups((previous) => ({
        ...previous,
        [activeGroup.label]: true,
      }));
    }
  }, [pathname]);

  const handleToggle = (label) => {
    setExpandedGroups((prev) => ({
      ...prev,
      [label]: !prev[label],
    }));
  };

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* =========================
          BRAND / LOGO HEADER
      ========================== */}
      <div className="flex h-20 shrink-0 flex-col justify-center px-6">
        <span className="font-display text-2xl font-semibold leading-none text-gold">
          {selectedTheme.logoText}
        </span>
        <span className="mt-1.5 text-xs text-white/50">
          {selectedTheme.logoSubtitle}
        </span>
      </div>

      {/* =========================
          NAVIGATION
      ========================== */}
      <nav className="flex-1 space-y-1 overflow-y-auto overflow-x-hidden px-3 pb-4 [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-white/15 hover:[&::-webkit-scrollbar-thumb]:bg-white/25">
        {navigation.map((item) => (
          <NavItem
            key={item.to || item.label}
            item={item}
            onNavigate={onNavigate}
            isOpen={expandedGroups[item.label] ?? false}
            onToggle={handleToggle}
          />
        ))}
      </nav>
    </div>
  );
}

export default function Sidebar() {
  return (
    <aside className="hidden md:fixed md:inset-y-0 md:flex md:w-64 md:flex-col bg-ink h-screen overflow-hidden">
      <SidebarContent />
    </aside>
  );
}
