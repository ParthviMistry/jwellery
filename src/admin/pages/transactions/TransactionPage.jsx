import React from "react";
import MasterPage from "@/components/common/MasterPage";
import { formatCurrency, formatDate } from "@/lib/utils";

// Voucher columns share the same date and amount formats.
const formats = {
  invoiceDate: { render: (row) => (row.invoiceDate ? formatDate(row.invoiceDate) : "—") },
  amount: { render: (row) => formatCurrency(Number(row.amount) || 0), value: (row) => Number(row.amount) || 0 },
};

export default function TransactionPage({
  title,
  subtitle,
  resourceLabel,
  initialData,
  columns,
  formFields,
}) {
  return (
    <MasterPage
      title={title}
      subtitle={subtitle}
      resourceLabel={resourceLabel}
      initialData={initialData}
      columns={columns.map((column) => ({ ...column, ...formats[column.key] }))}
      formFields={formFields}
      filters={[{ id: "approval", label: "Status", value: (row) => row.status }]}
      dateOf={(row) => row.invoiceDate}
    />
  );
}
