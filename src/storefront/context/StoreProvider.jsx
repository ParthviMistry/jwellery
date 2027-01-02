import React, { createContext, useContext, useEffect, useState } from "react";
import { Check } from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { currencies } from "@/config/currencies";
import { api } from "@/storefront/services/api";
import { getCustomerSession } from "@/storefront/services/auth";
import { useCustomerList } from "@/storefront/hooks/useCustomerList";
import { fallbackProducts } from "@/storefront/data/mockData";
import { cleanList, normalize } from "@/storefront/utils/formatters";

const Store = createContext(null);

// A saved currency may have been taken off the list since.
function getSavedCurrency() {
  const saved = localStorage.getItem("regnor-currency");
  return Object.hasOwn(currencies, saved) ? saved : "INR";
}

// A cart or wishlist row from the API holds the product's current details; its own "id" is the row's.
const toProduct = (row) =>
  normalize({ ...row, id: row.productId, isActive: row.isAvailable });

const fetchCart = async (userMasterId) =>
  cleanList(await api.cart(userMasterId)).map((row) => ({
    id: row.id,
    qty: row.quantity,
    product: toProduct(row),
  }));

// Products, each with the "wishlistId" of its row.
const fetchWishlist = async (userMasterId) =>
  cleanList(await api.wishlist(userMasterId)).map((row) => ({
    ...toProduct(row),
    wishlistId: row.id,
  }));

const cartError = "We couldn't update your bag. Please try again.";

const isSameProduct = (a, b) => String(a.id) === String(b.id);

// Sample products, shown while the shop is offline, have ids such as "RG-101".
const isSample = (product) => !Number.isInteger(Number(product.id));

export function StoreProvider({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [products, setProducts] = useState(() => fallbackProducts.map(normalize)),
    [catalog, setCatalog] = useState({}),
    [apiState, setApiState] = useState("loading"),
    [apiError, setApiError] = useState("");
  // Signing in or out changes the page, which renders this again with the new customer.
  const customerId = getCustomerSession()?.id;
  const {
    items: cart,
    setItems: setCart,
    status: cartStatus,
    save: saveCart,
  } = useCustomerList(customerId, fetchCart);
  const {
    items: wishlist,
    setItems: setWishlist,
    status: wishlistStatus,
    save: saveWishlist,
  } = useCustomerList(customerId, fetchWishlist);
  const [currency, setCurrency] = useState(getSavedCurrency),
    [drawer, setDrawer] = useState(false),
    [toast, setToast] = useState("");
  const [theme, setTheme] = useState(() =>
    localStorage.getItem("regnor-theme") === "dark" ? "dark" : "light",
  );
  const [recent, setRecent] = useState([]);
  useEffect(() => {
    localStorage.setItem("regnor-currency", currency);
  }, [currency]);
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
  // Visitors can browse, but only a signed-in customer has a bag and a wishlist.
  // The login page returns them to the page they were on.
  const askToSignIn = (message) => {
    notify(message);
    navigate("/login", { state: { from: location } });
  };
  const add = async (p, qty = 1) => {
    if (isSample(p)) {
      notify("This is a sample piece and can't be added to your bag.");
      return;
    }
    if (!customerId) {
      askToSignIn("Please sign in to add pieces to your bag.");
      return;
    }
    const isSaved = await saveCart(() =>
      api.addCartDetail({
        userMasterId: customerId,
        productId: Number(p.id),
        quantity: qty,
      }),
    );
    notify(isSaved ? "Added to your bag" : cartError);
  };
  // Shows the change at once; the saved cart replaces it afterwards. A quantity of 0 removes the piece.
  const changeQty = async (productId, qty) => {
    const line = cart.find((x) => String(x.product.id) === String(productId));
    if (!line) return;
    setCart((prev) =>
      prev
        .map((x) => (x.id === line.id ? { ...x, qty } : x))
        .filter((x) => x.qty > 0),
    );
    const isSaved = await saveCart(() =>
      qty > 0
        ? api.updateCartDetail(line.id, {
            userMasterId: customerId,
            quantity: qty,
          })
        : api.deleteCartDetail(line.id, customerId),
    );
    if (!isSaved) notify(cartError);
  };
  // Shows the change at once; the saved wishlist replaces it afterwards.
  const toggleWish = async (p) => {
    if (isSample(p)) {
      notify("This is a sample piece and can't be saved.");
      return;
    }
    if (!customerId) {
      askToSignIn("Please sign in to save pieces.");
      return;
    }
    const isRemoving = wishlist.some((x) => isSameProduct(x, p));
    setWishlist((prev) =>
      isRemoving ? prev.filter((x) => !isSameProduct(x, p)) : [...prev, p],
    );
    const isSaved = await saveWishlist(async () => {
      if (!isRemoving) {
        await api.addWishlist({
          userMasterId: customerId,
          productId: Number(p.id),
        });
        return;
      }
      // Read the row's ID now: a piece saved a moment ago doesn't have one in the browser yet.
      const saved = await fetchWishlist(customerId);
      const row = saved.find((x) => isSameProduct(x, p));
      if (row) await api.deleteWishlist(row.wishlistId, customerId);
    });
    if (!isSaved) notify("We couldn't update your wishlist. Please try again.");
    else
      notify(isRemoving ? "Removed from saved pieces" : "Saved to your wishlist");
  };
  const track = (p) =>
    setRecent((prev) =>
      [p, ...prev.filter((x) => String(x.id) !== String(p.id))].slice(0, 6),
    );
  const value = {
    isSignedIn: Boolean(customerId),
    products,
    catalog,
    apiState,
    apiError,
    cart,
    cartStatus,
    wishlist,
    wishlistStatus,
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
