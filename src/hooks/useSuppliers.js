import { useEffect, useState } from "react";
import { toast } from "sonner";
import { getApiError, getSuppliers } from "@/services/purchases";

// Suppliers as filter options: [{ value, label }].
export function useSuppliers() {
  const [options, setOptions] = useState([]);

  useEffect(() => {
    let active = true;
    getSuppliers()
      .then((suppliers) => active && setOptions(
        (suppliers || []).map((supplier) => ({ value: String(supplier.id), label: supplier.name })),
      ))
      .catch((error) => active && toast.error(`Couldn't load suppliers. ${getApiError(error)}`));
    return () => { active = false; };
  }, []);

  return options;
}
