import React, { createContext, useContext, useEffect, useState } from "react";
import { Check } from "lucide-react";
import { api } from "@/storefront/services/api";
import { fallbackProducts } from "@/storefront/data/mockData";
import { cleanList, normalize } from "@/storefront/utils/formatters";

const Store = createContext(null);

export function StoreProvider({ children }) {
  const [products, setProducts] = useState(() => fallbackProducts.map(normalize)),
    [catalog, setCatalog] = useState({}),
    [apiState, setApiState] = useState("loading"),
    [apiError, setApiError] = useState("");
  const [cart, setCart] = useState(() =>
      JSON.parse(localStorage.getItem("regnor-cart") || "[]"),
    ),
    [wishlist, setWishlist] = useState(() =>
      JSON.parse(localStorage.getItem("regnor-wishlist") || "[]"),
    );
  const [currency, setCurrency] = useState("INR"),
    [drawer, setDrawer] = useState(false),
    [toast, setToast] = useState("");
  const [theme, setTheme] = useState(() =>
    localStorage.getItem("regnor-theme") === "dark" ? "dark" : "light",
  );
  const [recent, setRecent] = useState([]);
  useEffect(() => {
    localStorage.setItem("regnor-cart", JSON.stringify(cart));
  }, [cart]);
  useEffect(() => {
    localStorage.setItem("regnor-wishlist", JSON.stringify(wishlist));
  }, [wishlist]);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document
      .querySelector(".storefront-shell")
      ?.setAttribute("data-theme", theme);
    localStorage.setItem("regnor-theme", theme);
  }, [theme]);
  useEffect(() => {
    let alive = true;
    api
      .products()
      .then((data) => {
        if (!alive) return;
        const list = cleanList(data)
          .map(normalize)
          .filter((p) => p.isActive);
        if (list.length) {
          setProducts(list);
          setApiState("connected");
        } else setApiState("connected-empty");
      })
      .catch((e) => {
        if (!alive) return;
        setApiState("demo");
        setApiError(e.message);
      });
    Promise.all(
      ["categories", "subcategories", "product-types", "styles", "brands"].map(
        async (key) => {
          try {
            return [key, cleanList(await api.category(key))];
          } catch {
            return [key, []];
          }
        },
      ),
    ).then((entries) => {
      if (alive) setCatalog(Object.fromEntries(entries));
    });
    return () => {
      alive = false;
    };
  }, []);
  const notify = (t) => {
    setToast(t);
    setTimeout(() => setToast(""), 2600);
  };
  const add = (p, qty = 1) => {
    setCart((prev) => {
      const id = String(p.id),
        old = prev.find((x) => String(x.product.id) === id);
      return old
        ? prev.map((x) =>
            String(x.product.id) === id ? { ...x, qty: x.qty + qty } : x,
          )
        : [...prev, { product: p, qty }];
    });
    notify("Added to your bag");
  };
  const changeQty = (id, qty) =>
    setCart((prev) =>
      prev
        .map((x) => (String(x.product.id) === String(id) ? { ...x, qty } : x))
        .filter((x) => x.qty > 0),
    );
  const toggleWish = (p) => {
    setWishlist((prev) =>
      prev.some((x) => String(x.id) === String(p.id))
        ? prev.filter((x) => String(x.id) !== String(p.id))
        : [...prev, p],
    );
    notify(
      wishlist.some((x) => String(x.id) === String(p.id))
        ? "Removed from saved pieces"
        : "Saved to your wishlist",
    );
  };
  const track = (p) =>
    setRecent((prev) =>
      [p, ...prev.filter((x) => String(x.id) !== String(p.id))].slice(0, 6),
    );
  const value = {
    products,
    catalog,
    apiState,
    apiError,
    cart,
    wishlist,
    currency,
    setCurrency,
    theme,
    setTheme,
    drawer,
    setDrawer,
    add,
    changeQty,
    toggleWish,
    notify,
    recent,
    track,
  };
  return (
    <Store.Provider value={value}>
      {children}
      {toast && (
        <div className="toast">
          <Check size={16} />
          {toast}
        </div>
      )}
    </Store.Provider>
  );
}

export const useStore = () => useContext(Store);
export { cleanList } from "@/storefront/utils/formatters";
