import { useEffect, useRef, useState } from "react";
import { getCustomerSession } from "@/storefront/services/auth";

// Keeps a list that the API stores for the signed-in customer, such as the cart or the wishlist.
// "fetchList" gets the list for a customer ID. Call "save" with a function that sends one change.
export function useCustomerList(customerId, fetchList) {
  const [items, setItems] = useState([]),
    [status, setStatus] = useState("loading");
  const queue = useRef(Promise.resolve()),
    pendingSaves = useRef(0),
    latestLoad = useRef(0);

  const load = async (userMasterId) => {
    const thisLoad = ++latestLoad.current;
    // Skip an answer that is out of date: a newer load, an unsaved change, or another customer.
    const isCurrent = () =>
      thisLoad === latestLoad.current &&
      !pendingSaves.current &&
      getCustomerSession()?.id === userMasterId;
    try {
      const list = await fetchList(userMasterId);
      if (!isCurrent()) return;
      setItems(list);
      setStatus("ready");
    } catch {
      if (isCurrent()) setStatus("error");
    }
  };

  // Saves one change after another, then reads the saved list once the last one is done.
  // Returns whether the change was saved.
  const save = async (request) => {
    pendingSaves.current += 1;
    const saved = queue.current.then(request).then(
      () => true,
      () => false,
    );
    queue.current = saved;
    const isSaved = await saved;
    pendingSaves.current -= 1;
    // Read the session again: another customer may have signed in while this was saving.
    const currentId = getCustomerSession()?.id;
    if (!pendingSaves.current && currentId) load(currentId);
    return isSaved;
  };

  useEffect(() => {
    setItems([]);
    setStatus("loading");
    if (customerId) load(customerId);
  }, [customerId]);

  return { items, setItems, status, save };
}
