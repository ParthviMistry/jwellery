import { useEffect, useState } from "react";
import { api } from "@/storefront/services/api";

const STORAGE_KEY = "regnor-coupon";

// Checks a coupon code against the bag, and again whenever the bag changes.
// The server works out every amount from its own prices; the browser only shows them.
export function useCoupon(cart) {
  // A new object for each submit, so the same code can be tried again.
  const [request, setRequest] = useState(() => {
    const code = localStorage.getItem(STORAGE_KEY);
    return code ? { code } : null;
  });
  const [answer, setAnswer] = useState(null);

  const bagKey = JSON.stringify(
    cart.map(({ product, qty }) => ({ productId: product.id, quantity: qty })),
  );
  // An answer counts only for the request and the bag it was given for.
  const current =
    answer?.request === request && answer?.bagKey === bagKey ? answer : null;

  useEffect(() => {
    const items = JSON.parse(bagKey).map((item) => ({
      ...item,
      productId: Number(item.productId),
    }));
    if (!request || !items.length) return undefined;

    let alive = true;
    const finish = (result) => {
      if (!alive) return;
      if (result.isApplied) localStorage.setItem(STORAGE_KEY, result.code);
      else localStorage.removeItem(STORAGE_KEY);
      setAnswer({ request, bagKey, ...result });
    };

    // Sample products, shown while the shop is offline, have ids such as "RG-101".
    if (items.some((item) => !Number.isInteger(item.productId))) {
      finish({
        message:
          "Your bag has sample pieces. Remove them to use a coupon.",
      });
    } else {
      api
        .applyCoupon({ code: request.code, items })
        .then(finish)
        .catch(() =>
          finish({
            message: "We couldn't check this code. Please try again.",
          }),
        );
    }
    return () => {
      alive = false;
    };
  }, [request, bagKey]);

  return {
    checking: Boolean(request && cart.length && !current),
    applied: current?.isApplied ? current : null,
    error: current && !current.isApplied ? current.message : "",
    apply: (code) => setRequest({ code }),
    remove: () => {
      localStorage.removeItem(STORAGE_KEY);
      setRequest(null);
    },
  };
}
