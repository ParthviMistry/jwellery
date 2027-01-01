import React from "react";
import MetalMasterPage from "@/components/common/MetalMasterPage";

const fields = [
  { key: "name", label: "Name", placeholder: "e.g. Gold", maxLength: 100 },
];

export default function MetalTypePage() {
  return (
    <MetalMasterPage
      resource="types"
      title="Metal Type"
      subtitle="Manage the metals used in your products."
      fields={fields}
    />
  );
}
