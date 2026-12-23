import React, { useState } from "react";
import { Download, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { downloadCsv } from "@/lib/table";
import { getApiError } from "@/services/purchases";

// Page header buttons for a list: export what is currently filtered, and add a record.
// Pass addTo for a link or onAdd for a dialog.
export default function ListActions({ list, exportName, addLabel, addTo, onAdd, addDisabled }) {
  const [exporting, setExporting] = useState(false);

  async function handleExport() {
    setExporting(true);
    try {
      const fileName = `${exportName}.csv`;
      downloadCsv(fileName, list.columns, await list.getAllRows());
      toast.success(`${fileName} downloaded`);
    } catch (error) {
      toast.error(getApiError(error));
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="outline" onClick={handleExport} disabled={exporting || list.total === 0}>
        <Download /> {exporting ? "Exporting…" : "Export"}
      </Button>
      {addTo && (
        <Button asChild>
          <Link to={addTo}><Plus /> {addLabel}</Link>
        </Button>
      )}
      {onAdd && (
        <Button onClick={onAdd} disabled={addDisabled}>
          <Plus /> {addLabel}
        </Button>
      )}
    </div>
  );
}
