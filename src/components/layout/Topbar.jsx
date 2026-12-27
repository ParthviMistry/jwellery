import React, { useState } from "react";
import { ChevronRight, LogOut, Menu, Settings as SettingsIcon, User as UserIcon } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import CommandSearch from "@/components/layout/CommandSearch";
import HelpMenu from "@/components/layout/HelpMenu";
import { SidebarContent } from "@/components/layout/Sidebar";
import StockNotifications from "@/components/layout/StockNotifications";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { getInitials } from "@/lib/utils";
import { getAdminSession, signOutAdmin } from "@/services/auth";

function Breadcrumbs({ crumbs }) {
  const trail = crumbs[0] === "Dashboard" ? crumbs : ["Home", ...crumbs];

  return (
    <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
      <ol className="flex min-w-0 items-center gap-1.5 text-[13px]">
        {trail.map((crumb, index) => {
          const isLast = index === trail.length - 1;
          return (
            <li
              key={crumb}
              aria-current={isLast ? "page" : undefined}
              className={isLast ? "flex min-w-0 items-center gap-1.5" : "hidden shrink-0 items-center gap-1.5 lg:flex"}
            >
              {index > 0 && (
                <ChevronRight aria-hidden="true" className="hidden h-3.5 w-3.5 shrink-0 text-muted-foreground lg:block" />
              )}
              {isLast ? (
                <span className="truncate font-semibold">{crumb}</span>
              ) : crumb === "Home" ? (
                <Link to="/" className="text-muted-foreground hover:text-foreground hover:underline">Home</Link>
              ) : (
                <span className="text-muted-foreground">{crumb}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export default function Topbar({ crumbs = [] }) {
  const [open, setOpen] = useState(false);
  const [currentUser] = useState(getAdminSession);
  const navigate = useNavigate();

  function handleSignOut() {
    signOutAdmin();
    navigate("/login", { replace: true });
  }

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-border bg-card px-4 sm:gap-3 sm:px-5">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" aria-label="Open menu" className="-ml-2 md:hidden">
            <Menu className="size-5" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-[264px] p-0">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <SheetDescription className="sr-only">Main navigation</SheetDescription>
          <SidebarContent onNavigate={() => setOpen(false)} />
        </SheetContent>
      </Sheet>

      <Breadcrumbs crumbs={crumbs} />
      <CommandSearch />
      <HelpMenu />
      <StockNotifications />

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            aria-label={`Account menu for ${currentUser.name}`}
            className="flex shrink-0 items-center gap-2.5 rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-card"
          >
            <Avatar>
              <AvatarFallback className="bg-ink text-gold">{getInitials(currentUser.name)}</AvatarFallback>
            </Avatar>
            <span className="hidden leading-tight lg:block">
              <span className="block text-[13px] font-semibold">{currentUser.name}</span>
              <span className="block text-xs text-muted-foreground">{currentUser.role}</span>
            </span>
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>My account</DropdownMenuLabel>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => navigate("/settings")}>
            <UserIcon className="mr-2 h-4 w-4" /> Profile
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => navigate("/settings")}>
            <SettingsIcon className="mr-2 h-4 w-4" /> Settings
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={handleSignOut}>
            <LogOut className="mr-2 h-4 w-4" /> Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}
