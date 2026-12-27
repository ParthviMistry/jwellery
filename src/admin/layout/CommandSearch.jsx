import React, { useEffect, useState } from "react";
import { FileText, Gem, Plus, Search, ShoppingBag } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { navigation } from "@/config/navigation";
import { getRecentOrders } from "@/services/dashboard";
import { getProducts } from "@/services/purchases";

const pages = navigation.flatMap((item) =>
  item.children
    ? item.children.map((child) => ({ to: child.to, label: child.label, group: item.label, icon: item.icon }))
    : [{ to: item.to, label: item.label, group: "", icon: item.icon }],
);

const actions = [
  { to: "/products/new", label: "Add product" },
  { to: "/transactions/purchase-master/new", label: "New purchase" },
  { to: "/transactions/purchase-return-master/new", label: "New purchase return" },
];

const isTyping = (element) =>
  element?.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(element?.tagName);

export default function CommandSearch() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [products, setProducts] = useState([]);
  const [productsFailed, setProductsFailed] = useState(false);

  useEffect(() => {
    function handleKey(event) {
      const isShortcut = (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k";
      const isSlash = event.key === "/" && !isTyping(event.target) && !document.querySelector("[role=dialog]");
      if (!isShortcut && !isSlash) return;
      event.preventDefault();
      setOpen(true);
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    let active = true;
    setQuery("");
    setProductsFailed(false);
    getProducts()
      .then((result) => active && setProducts(result || []))
      .catch(() => active && setProductsFailed(true));
    return () => { active = false; };
  }, [open]);

  function go(to) {
    setOpen(false);
    navigate(to);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Search"
        className="flex h-9 w-9 shrink-0 items-center justify-center gap-2 rounded-md border border-input bg-muted text-sm text-muted-foreground transition-colors hover:border-foreground/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:w-56 sm:justify-start sm:px-3 lg:w-72"
      >
        <Search className="h-4 w-4 shrink-0" />
        <span className="hidden flex-1 truncate text-left sm:block">Search or jump to</span>
        <kbd className="hidden rounded border border-border bg-card px-1.5 font-sans text-[11px] sm:block">/</kbd>
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="top-[12%] max-w-xl translate-y-0 gap-0 overflow-hidden p-0">
          <DialogTitle className="sr-only">Search</DialogTitle>
          <DialogDescription className="sr-only">Find a page, product or order.</DialogDescription>
          <Command>
            <div className="border-b border-border py-1 pr-10 [&_[data-slot=input-group]]:border-0">
              <CommandInput
                aria-label="Search pages, products and orders"
                placeholder="Search pages, products, orders…"
                value={query}
                onValueChange={setQuery}
                className="bg-transparent px-2 outline-none"
              />
            </div>
            <CommandList className="max-h-[60vh] scrollbar-thin">
              <CommandEmpty>Nothing matches “{query}”.</CommandEmpty>
              <CommandGroup heading="Quick actions">
                {actions.map((action) => (
                  <CommandItem key={action.to} value={`action ${action.label}`} onSelect={() => go(action.to)}>
                    <Plus /> {action.label}
                  </CommandItem>
                ))}
              </CommandGroup>
              <CommandGroup heading="Pages">
                {pages.map(({ to, label, group, icon: Icon = FileText }) => (
                  <CommandItem key={to} value={`page ${group} ${label}`} onSelect={() => go(to)}>
                    <Icon /> {label}
                    {group && group !== label && <span className="text-xs text-muted-foreground">{group}</span>}
                  </CommandItem>
                ))}
              </CommandGroup>
              {query.trim() && products.length > 0 && (
                <CommandGroup heading="Products">
                  {products.map((product) => (
                    <CommandItem
                      key={product.id}
                      value={`product ${product.name} ${product.sku} ${product.id}`}
                      onSelect={() => go(`/products/${product.id}`)}
                    >
                      <Gem /> <span className="truncate">{product.name}</span>
                      <span className="shrink-0 text-xs text-muted-foreground">{product.sku}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
              {query.trim() && (
                <CommandGroup heading="Orders">
                  {getRecentOrders(Infinity).map((order) => (
                    <CommandItem key={order.id} value={`order ${order.id} ${order.customer}`} onSelect={() => go(`/orders/${order.id}`)}>
                      <ShoppingBag /> {order.id}
                      <span className="text-xs text-muted-foreground">{order.customer}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              )}
            </CommandList>
            {productsFailed && (
              <p role="status" className="border-t border-border px-3 py-2 text-xs text-muted-foreground">
                Products couldn't be loaded, so they aren't included in this search.
              </p>
            )}
          </Command>
        </DialogContent>
      </Dialog>
    </>
  );
}
