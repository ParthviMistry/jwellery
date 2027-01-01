import React from "react";
import MetalMasterPage from "@/components/common/MetalMasterPage";

const fields = [
  { key: "name", label: "Name", placeholder: "e.g. Yellow Gold", maxLength: 100 },
  { key: "code", label: "Code", placeholder: "e.g. YG", maxLength: 20 },
];

export default function MetalColorPage() {
  return (
    <MetalMasterPage
      resource="colors"
      title="Metal Color"
      subtitle="Manage metal color variations for product design."
      fields={fields}
    />
  );
}
