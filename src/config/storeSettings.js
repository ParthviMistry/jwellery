// Tabs and fields on the Settings page. "financialYear" options come from the API.
export const settingsSections = [
  {
    id: "profile",
    label: "Business profile",
    fields: [
      { id: "businessName", label: "Business name", required: true, maxLength: 100 },
      {
        id: "gstin",
        label: "GSTIN",
        placeholder: "15-character GSTIN",
        maxLength: 15,
        uppercase: true,
        pattern: "[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][0-9A-Z]Z[0-9A-Z]",
        title: "Enter a 15-character GSTIN, or leave it empty.",
      },
      { id: "phone", label: "Phone", type: "tel", placeholder: "Store phone number", maxLength: 20 },
      { id: "email", label: "Email", type: "email", placeholder: "Store email address", maxLength: 100 },
      { id: "invoicePrefix", label: "Invoice prefix", placeholder: "e.g. INV/26-27/", maxLength: 20 },
      { id: "currency", label: "Currency", options: ["Indian Rupee (₹)"] },
    ],
  },
  {
    id: "financialYear",
    label: "Financial year",
    fields: [
      { id: "financialYearId", label: "Current year", type: "financialYear" },
      { id: "weightUnit", label: "Weight unit", options: ["Grams", "Tola"] },
      { id: "booksLockDate", label: "Books lock date", type: "date" },
    ],
  },
  {
    id: "tax",
    label: "Tax and hallmarking",
    fields: [
      { id: "gstRate", label: "GST on jewellery (%)", type: "number", min: 0, max: 100, step: 0.01 },
      { id: "hsnCode", label: "HSN code", pattern: "[0-9]{4,8}", title: "Enter 4 to 8 digits.", maxLength: 8 },
      { id: "bisLicence", label: "BIS licence number", placeholder: "Licence number", maxLength: 50 },
      { id: "hallmarkingCentre", label: "Hallmarking centre", placeholder: "Centre name", maxLength: 100 },
    ],
  },
  {
    id: "alerts",
    label: "Alerts",
    fields: [
      { id: "alertEmail", label: "Send low-stock alerts to", type: "email", placeholder: "Email address", maxLength: 100 },
      { id: "alertFrequency", label: "Alert frequency", options: ["As it happens", "Daily summary", "Weekly summary"] },
      { id: "minimumStock", label: "Default minimum stock", type: "number", min: 0, step: 1 },
    ],
  },
];

export const settingsDefaults = {
  currency: "Indian Rupee (₹)",
  weightUnit: "Grams",
  gstRate: "3",
  hsnCode: "7113",
  alertFrequency: "As it happens",
  minimumStock: "5",
};
