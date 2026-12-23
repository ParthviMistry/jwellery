import React, { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { Link } from "react-router-dom";
import StockAlertList from "@/components/common/StockAlertList";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { getInventoryAlerts } from "@/services/dashboard";
import { getApiError } from "@/services/purchases";

export default function StockNotifications() {
  const [open, setOpen] = useState(false);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!open) return undefined;
    let active = true;
    setLoading(true);
    setError("");
    getInventoryAlerts()
      .then((result) => active && setAlerts(result))
      .catch((requestError) => active && setError(getApiError(requestError)))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [open, attempt]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Stock alerts" title="Stock alerts">
          <Bell className="size-[18px]" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={8} className="w-[340px] max-w-[calc(100vw-2rem)] gap-3 border border-border p-4 shadow-overlay">
        <p className="text-[15px] font-semibold">Stock alerts</p>
        <StockAlertList
          alerts={alerts}
          loading={loading}
          error={error}
          onRetry={() => setAttempt((count) => count + 1)}
          onNavigate={() => setOpen(false)}
        />
        <Button variant="outline" size="sm" asChild>
          <Link to="/inventory" onClick={() => setOpen(false)}>Open inventory</Link>
        </Button>
      </PopoverContent>
    </Popover>
  );
}
