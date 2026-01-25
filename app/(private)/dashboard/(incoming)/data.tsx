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

export const incomingCategories: CategoryCard[] = [
  {
    id: "receiving",
    name: "Receiving",
    description: "Receiving of goods and services",
    count: 124,
    icon: "/incoming_icons/receiving.png",
    columns: [
      { key: "dateReceived", label: "Date" },
      { key: "code", label: "Control No" },
      { key: "particulars", label: "Particulars" },
      { key: "category", label: "Assign To" },
      { key: "status", label: "Status" },
      { key: "approvedAmount", label: "Approved Amount" },
      { key: "remarks", label: "Remarks" },
    ],
  },
  {
    id: "barangay-affairs",
    name: "Barangay Affairs",
    description: "Local governance and community matters",
    count: 89,
    icon: "/incoming_icons/barangay-affairs.png",
    columns: [
      { key: "dateReceived", label: "Date" },
      { key: "code", label: "Control No" },
      { key: "particulars", label: "Particulars" },
      { key: "category", label: "Assign To" },
      { key: "status", label: "Status" },
      { key: "approvedAmount", label: "Approved Amount" },
      { key: "remarks", label: "Remarks" },
    ],
  },
  {
    id: "financial-assistance",
    name: "Financial Assistance",
    description: "Financial aid and support requests",
    count: 156,
    icon: "/incoming_icons/financial-assistance1.png",
    columns: [
      { key: "dateReceived", label: "Date" },
      { key: "code", label: "Control No" },
      { key: "particulars", label: "Particulars" },
      { key: "category", label: "Assign To" },
      { key: "status", label: "Status" },
      { key: "approvedAmount", label: "Approved Amount" },
      { key: "remarks", label: "Remarks" },
    ],
  },
  {
    id: "use-of-facilities",
    name: "Use of Facilities",
    description: "Requests for facility usage",
    count: 67,
    icon: "/incoming_icons/use-of-facilities1.png",
    columns: [
      { key: "dateReceived", label: "Date" },
      { key: "code", label: "Control No" },
      { key: "particulars", label: "Particulars" },
      { key: "category", label: "Assign To" },
      { key: "status", label: "Status" },
      { key: "approvedAmount", label: "Approved Amount" },
      { key: "remarks", label: "Remarks" },
    ],
  },
  {
    id: "use-of-vehicle",
    name: "Use of Vehicle and Ambulance",
    description: "Transportation and ambulance requests",
    count: 43,
    icon: "/incoming_icons/use-of-vehicle1.png",
    columns: [
      { key: "dateReceived", label: "Date" },
      { key: "code", label: "Control No" },
      { key: "particulars", label: "Particulars" },
      { key: "category", label: "Assign To" },
      { key: "status", label: "Status" },
      { key: "approvedAmount", label: "Approved Amount" },
      { key: "remarks", label: "Remarks" },
    ],
  },
  {
    id: "appointment-meeting",
    name: "Appointment/Meeting",
    description: "Scheduling and meeting requests",
    count: 92,
    icon: "/incoming_icons/appointment-meeting1.png",
    columns: [
      { key: "dateReceived", label: "Date" },
      { key: "code", label: "Control No" },
      { key: "particulars", label: "Particulars" },
      { key: "category", label: "Assign To" },
      { key: "status", label: "Status" },
      { key: "approvedAmount", label: "Approved Amount" },
      { key: "remarks", label: "Remarks" },
    ],
  },
  {
    id: "other-request",
    name: "Other Request",
    description: "Miscellaneous requests and inquiries",
    count: 38,
    icon: "/incoming_icons/other-request1.png",
    columns: [
      { key: "dateReceived", label: "Date" },
      { key: "code", label: "Control No" },
      { key: "particulars", label: "Particulars" },
      { key: "category", label: "Assign To" },
      { key: "status", label: "Status" },
      { key: "approvedAmount", label: "Approved Amount" },
      { key: "remarks", label: "Remarks" },
    ],
  },
  {
    id: "social-service",
    name: "Social Services",
    description: "Social services and community outreach",
    count: 112,
    icon: "/incoming_icons/social-service.png",
    columns: [
      { key: "dateReceived", label: "Date" },
      { key: "code", label: "Control No" },
      { key: "particulars", label: "Particulars" },
      { key: "category", label: "Assign To" },
      { key: "status", label: "Status" },
      { key: "approvedAmount", label: "Approved Amount" },
      { key: "remarks", label: "Remarks" },
    ],
  },
];
