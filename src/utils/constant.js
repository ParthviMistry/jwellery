import React from "react";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";
import StatusBadge from "@/components/common/StatusBadge";

const getStatus = (record) => (record.isActive ? "Active" : "Inactive");

export const statusFilter = {
  id: "status",
  label: "Status",
  value: getStatus,
  options: ["Active", "Inactive"],
};

export const tierVariants = {
  Platinum: "gold",
  Gold: "gold",
  Silver: "secondary",
  New: "outline",
};

export const purchasePaymentMethods = ["Zelle", "ACH", "Wire", "Cheque"];

export const paymentVariants = {
  Paid: "success",
  Partial: "warning",
  Unpaid: "destructive",
  "No amount": "secondary",
};

// The API stores exact totals, so less than one cent left over counts as paid.
export function getPurchaseDue(purchase) {
  const due = purchase.totalAmount - purchase.paidAmount;
  return due < 0.01 ? 0 : due;
}

// A purchase has no amount until its first item is added.
export function getPaymentStatus(purchase) {
  if (purchase.totalAmount === 0) return "No amount";
  if (getPurchaseDue(purchase) === 0) return "Paid";
  return purchase.paidAmount > 0 ? "Partial" : "Unpaid";
}

export const getAvailability = (stone) =>
  stone.isAvailable ? "Available" : "Unavailable";

export const stoneEnumOptions = {
  colorType: ["White", "Fancy"],
  whiteColorCode: "DEFGHIJKLMNOPQRSTUVWXYZ".split(""),
  fancyColorCode: [
    "Yellow",
    "Orange",
    "Pink",
    "Blue",
    "Green",
    "Brown",
    "Red",
    "White",
    "Violet",
    "Purple",
    "Gray",
    "Olive",
    "Black",
    "Other",
  ],
  fancyOvertone: [
    "Yellow",
    "Yellowish",
    "Pink",
    "Pinkish",
    "Blue",
    "Bluish",
    "Red",
    "Reddish",
    "Green",
    "Greenish",
    "Purple",
    "Purplish",
    "Orange",
    "Orangy",
    "Violet",
    "Violetish",
    "Gray",
    "Grayish",
    "Black",
    "Brown",
    "Brownish",
    "Champagne",
    "Cognac",
    "Chameleon",
    "White",
    "Other",
  ],
  fancyIntensity: [
    "Fancy Deep",
    "Fancy Dark",
    "Fancy Vivid",
    "Fancy Intense",
    "Fancy",
    "Very Light",
    "Fancy Light",
    "Light",
    "Faint",
  ],
  clarity: ["IF", "VVS1", "VVS2", "VS1", "VS2", "SI1", "SI2", "I1"],
  growthType: ["Natural", "CVD", "HPHT"],
};

export const stoneTextFields = [
  ["stoneType", "Stone Type", 100],
  ["stockId", "Stock ID", 100],
  ["lab", "Lab", 50],
  ["report", "Report", 100],
  ["colorCode", "Color Code", 100],
  ["overtone", "Overtone", 100],
  ["intensity", "Intensity", 100],
  ["cut", "Cut", 100],
  ["polish", "Polish", 100],
  ["symmetry", "Symmetry", 100],
  ["fluorescence", "Fluorescence", 100],
  ["certificateLink", "Certificate Link", 2000],
  ["culetSize", "Culet Size", 100],
  ["girdleName", "Girdle Name", 100],
];

export const stoneDecimalFields = [
  ["carat", "Carat", true],
  ["table", "Table", false],
  ["depth", "Depth", false],
  ["ratio", "Ratio", false],
  ["length", "Length", false],
  ["width", "Width", false],
  ["rapo", "Rapo", false],
  ["percent", "Percent", false],
  ["total", "Total", false],
  ["crownAngle", "Crown Angle", false],
  ["crownHeight", "Crown Height", false],
  ["pavilionAngle", "Pavilion Angle", false],
  ["pavilionHeight", "Pavilion Height", false],
  ["girdlePercentage", "Girdle Percentage", false],
];

export const stoneNonNegativeDecimalFields = new Set([
  "carat",
  "table",
  "depth",
  "ratio",
  "length",
  "width",
]);

export const emptyStoneForm = {
  stoneType: "",
  stockId: "",
  lab: "",
  report: "",
  shapeId: "",
  carat: "",
  colorType: "White",
  colorCode: "",
  overtone: "",
  intensity: "",
  clarity: "IF",
  cut: "",
  polish: "",
  symmetry: "",
  fluorescence: "",
  table: "",
  depth: "",
  ratio: "",
  length: "",
  width: "",
  rapo: "",
  percent: "",
  total: "",
  certificateLink: "",
  productImgLinks: "",
  productImgPaths: "",
  productVideoLinks: "",
  productVideoPaths: "",
  crownAngle: "",
  crownHeight: "",
  pavilionAngle: "",
  pavilionHeight: "",
  culetSize: "",
  girdleName: "",
  girdlePercentage: "",
  growthType: "Natural",
  description: "",
  isAvailable: true,
};

export const countryColumns = [
  { id: "id", name: "ID", exportOnly: true },
  { id: "name", name: "Name" },
  { id: "phoneCode", name: "Phone Code" },
  { id: "alias", name: "Alias" },
];

export const stateColumns = [
  { id: "id", name: "ID", exportOnly: true },
  { id: "name", name: "Name" },
  { id: "alias", name: "Alias" },
  { id: "countryName", name: "Country" },
];

export const cityColumns = [
  { id: "id", name: "ID", exportOnly: true },
  { id: "name", name: "Name" },
  { id: "stateName", name: "State" },
  { id: "countryName", name: "Country" },
];

export const shapeColumns = [
  { id: "id", name: "ID", exportOnly: true },
  { id: "name", name: "Name" },
  { id: "imgPath", name: "Image Path" },
  {
    id: "createdAt",
    name: "Created Date",
    render: (shape) => (shape.createdAt ? formatDate(shape.createdAt) : "—"),
  },
];

export const stoneColumns = [
  { id: "id", name: "ID", exportOnly: true },
  { id: "stockId", name: "Stock ID" },
  { id: "stoneType", name: "Stone Type" },
  { id: "shapeName", name: "Shape" },
  { id: "carat", name: "Carat", align: "right" },
  { id: "colorCode", name: "Color" },
  { id: "clarity", name: "Clarity" },
  { id: "total", name: "Total", align: "right" },
  {
    id: "media",
    name: "Media",
    value: (stone) =>
      [stone.productImg && "Image", stone.productVideo && "Video"]
        .filter(Boolean)
        .join(", ") || "—",
  },
  {
    id: "isAvailable",
    name: "Availability",
    value: getAvailability,
    render: (stone) =>
      React.createElement(
        Badge,
        { variant: stone.isAvailable ? "success" : "secondary" },
        getAvailability(stone),
      ),
  },
  {
    id: "createdAt",
    name: "Created Date",
    render: (stone) => (stone.createdAt ? formatDate(stone.createdAt) : "—"),
  },
];

export const financialYearColumns = [
  { id: "id", name: "ID", exportOnly: true },
  { id: "name", name: "Financial Year" },
  {
    id: "startDate",
    name: "Start Date",
    render: (financialYear) =>
      financialYear.startDate ? formatDate(financialYear.startDate) : "—",
  },
  {
    id: "endDate",
    name: "End Date",
    render: (financialYear) =>
      financialYear.endDate ? formatDate(financialYear.endDate) : "—",
  },
  {
    id: "isActive",
    name: "Status",
    value: getStatus,
    render: (financialYear) =>
      React.createElement(StatusBadge, { isActive: financialYear.isActive }),
  },
];

export const adminUserColumns = [
  { id: "id", name: "ID", exportOnly: true },
  { id: "name", name: "Name" },
  { id: "email", name: "Email" },
  { id: "userType", name: "User Type" },
  { id: "phoneNo", name: "Phone" },
  {
    id: "isActive",
    name: "Status",
    value: getStatus,
    render: (user) =>
      React.createElement(StatusBadge, { isActive: user.isActive }),
  },
  {
    id: "createdAt",
    name: "Created Date",
    render: (user) => (user.createdAt ? formatDate(user.createdAt) : "—"),
  },
];
