import { useEffect, useState } from "react";
import { getApiError } from "@/services/purchases";

// Loads one record by id. "load" must be defined outside the component so it doesn't change.
export function useRecord(load, id) {
  const [result, setResult] = useState({ id: null, record: null });
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setError("");
    load(id)
      .then((record) => active && setResult({ id, record }))
      .catch((requestError) => active && setError(getApiError(requestError)));
    return () => { active = false; };
  }, [load, id, attempt]);

  // Never show the previous record while the next one loads.
  const record = result.id === id ? result.record : null;
  return { record, error, retry: () => setAttempt((count) => count + 1) };
}
