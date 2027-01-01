import React from "react";
import MetalMasterPage from "@/components/common/MetalMasterPage";

const fields = [
  { key: "metalTypeId", label: "Metal type", placeholder: "Select metal type", isMetalType: true },
  { key: "name", label: "Name", placeholder: "e.g. 18K", maxLength: 100 },
  { key: "purity", label: "Purity", placeholder: "e.g. 18 Carat", maxLength: 100 },
];

export default function MetalCaratPage() {
  return (
    <MetalMasterPage
      resource="carats"
      title="Metal Carat"
      subtitle="Manage the purity options for each metal, such as 18K for gold."
      fields={fields}
    />
  );
}
