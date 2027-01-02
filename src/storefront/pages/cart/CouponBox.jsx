import React, { useState } from "react";
import { Tag } from "lucide-react";
import { useStore } from "@/storefront/context/StoreProvider";
import { convertAmounts } from "@/storefront/utils/formatters";

// coupon: the value returned by useCoupon
export default function CouponBox({ coupon }) {
  const { currency } = useStore();
  const [code, setCode] = useState("");
  const { applied, checking, error } = coupon;

  function handleSubmit(event) {
    event.preventDefault();
    if (code.trim()) coupon.apply(code.trim());
  }

  function handleRemove() {
    setCode("");
    coupon.remove();
  }

  return (
    <section className="coupon-box" aria-label="Coupon">
      {applied ? (
        <div className="coupon-applied">
          <Tag size={14} aria-hidden="true" />
          <span role="status">{convertAmounts(applied.message, currency)}</span>
          <button type="button" onClick={handleRemove}>
            Remove
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <label htmlFor="coupon-code">Coupon code</label>
          <div className="coupon-entry">
            <input
              id="coupon-code"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              maxLength={30}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              placeholder="Enter code"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "coupon-error" : undefined}
            />
            <button
              type="submit"
              className="btn btn-dark btn-small"
              disabled={checking || !code.trim()}
            >
              {checking ? "Checking…" : "Apply"}
            </button>
          </div>
          {error && (
            <p id="coupon-error" className="coupon-error" role="alert">
              {convertAmounts(error, currency)}
            </p>
          )}
        </form>
      )}
    </section>
  );
}
