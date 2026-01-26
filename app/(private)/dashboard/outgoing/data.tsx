export interface ColumnDef {
  key: string;
  label: string;
}
export interface CategoryCard {
  id: string;
  name: string;
  description: string;
  count: number;
  icon: string; // URL to icon image
  columns?: ColumnDef[];
}

const DEFAULT_COLUMNS: ColumnDef[] = [
  { key: "dateReceived", label: "Date" },
  { key: "code", label: "Control No" },
  { key: "particulars", label: "Particulars" },
  { key: "category", label: "Assign To" },
  { key: "status", label: "Status" },
  { key: "approvedAmount", label: "Approved Amount" },
  { key: "remarks", label: "Remarks" },
];

export const outgoingCategories: CategoryCard[] = [
  {
    id: "receiving",
    name: "Receiving",
    description: "Outgoing records from Receiving",
    count: 24,
    icon: "/outgoing_icons/legal-documents.png",
    columns: DEFAULT_COLUMNS,
  },
  {
    id: "barangay-affairs",
    name: "Barangay Affairs",
    description: "Outgoing records for Barangay Affairs",
    count: 15,
    icon: "/outgoing_icons/memo.png",
    columns: DEFAULT_COLUMNS,
  },
  {
    id: "financial-assistance",
    name: "Financial Assistance",
    description: "Outgoing records for Financial Assistance",
    count: 32,
    icon: "/outgoing_icons/fuel-request.png",
    columns: DEFAULT_COLUMNS,
  },
  {
    id: "social-service",
    name: "Social Services",
    description: "Outgoing records for Social Services",
    count: 18,
    icon: "/outgoing_icons/legal-documents.png",
    columns: DEFAULT_COLUMNS,
  },
  {
    id: "use-of-facilities",
    name: "Use of Facilities",
    description: "Outgoing records for Use of Facilities",
    count: 12,
    icon: "/outgoing_icons/memo.png",
    columns: DEFAULT_COLUMNS,
  },
  {
    id: "appointment-meeting",
    name: "Appointment/Meeting",
    description: "Outgoing records for Appointment/Meeting",
    count: 21,
    icon: "/outgoing_icons/fuel-request.png",
    columns: DEFAULT_COLUMNS,
  },
  {
    id: "other-request",
    name: "Other Request",
    description: "Outgoing records for Other Request",
    count: 9,
    icon: "/outgoing_icons/legal-documents.png",
    columns: DEFAULT_COLUMNS,
  },
  {
    id: "use-of-vehicle",
    name: "Use of Vehicle and Ambulance",
    description: "Outgoing records for Use of Vehicle and Ambulance",
    count: 14,
    icon: "/outgoing_icons/memo.png",
    columns: DEFAULT_COLUMNS,
  },
];
