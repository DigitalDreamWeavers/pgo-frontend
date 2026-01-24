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
      { key: "no", label: "No." },
      { key: "code", label: "Code" },
      { key: "dateReceived", label: "Date Received" },
      { key: "particulars", label: "Particulars" },
      { key: "status", label: "Status" },
    ],
  },
  {
    id: "social-service",
    name: "Social Service",
    description: "Community support and welfare services",
    count: 124,
    icon: "/incoming_icons/social-service1.png",
    columns: [
      { key: "no", label: "No." },
      { key: "code", label: "Code" },
      { key: "dateReceived", label: "Date Received" },
      { key: "particulars", label: "Particulars" },
      { key: "status", label: "Status" },
    ],
  },
  {
    id: "barangay-affairs",
    name: "Barangay Affairs",
    description: "Local governance and community matters",
    count: 89,
    icon: "/incoming_icons/barangay-affairs.png",
    columns: [
      { key: "no", label: "No." },
      { key: "code", label: "Code" },
      { key: "dateReceived", label: "Date Received" },
      { key: "particulars", label: "Particulars" },
      { key: "status", label: "Status" },
    ],
  },
  {
    id: "financial-assistance",
    name: "Financial Assistance",
    description: "Financial aid and support requests",
    count: 156,
    icon: "/incoming_icons/financial-assistance1.png",
    columns: [
      { key: "no", label: "No." },
      { key: "code", label: "Code" },
      { key: "dateReceived", label: "Date Received" },
      { key: "municipality", label: "Municipality" },
      { key: "barangay", label: "Barangay" },
      { key: "organizations", label: "Organizations" },
      { key: "particulars", label: "Particulars" },
      { key: "requitioner", label: "Requisitioner" },
      { key: "contactNumber", label: "Contact Number" },
      { key: "approvedAmount", label: "Approved Amount" },
      { key: "status", label: "Status" },
      { key: "dateServedProcess", label: "Date Served/Process" },
    ],
  },
  {
    id: "use-of-facilities",
    name: "Use of Facilities",
    description: "Requests for facility usage",
    count: 67,
    icon: "/incoming_icons/use-of-facilities1.png",
    columns: [
      { key: "no", label: "No." },
      { key: "code", label: "Code" },
      { key: "dateReceived", label: "Date Received" },
      { key: "particulars", label: "Particulars" },
      { key: "status", label: "Status" },
    ],
  },
  {
    id: "use-of-vehicle",
    name: "Use of Vehicle and Ambulance",
    description: "Transportation and ambulance requests",
    count: 43,
    icon: "/incoming_icons/use-of-vehicle1.png",
    columns: [
      { key: "no", label: "No." },
      { key: "code", label: "Code" },
      { key: "dateReceived", label: "Date Received" },
      { key: "particulars", label: "Particulars" },
      { key: "status", label: "Status" },
    ],
  },
  {
    id: "appointment-meeting",
    name: "Appointment/Meeting",
    description: "Scheduling and meeting requests",
    count: 92,
    icon: "/incoming_icons/appointment-meeting1.png",
    columns: [
      { key: "no", label: "No." },
      { key: "code", label: "Code" },
      { key: "dateReceived", label: "Date Received" },
      { key: "particulars", label: "Particulars" },
      { key: "status", label: "Status" },
    ],
  },
  {
    id: "other-request",
    name: "Other Request",
    description: "Miscellaneous requests and inquiries",
    count: 38,
    icon: "/incoming_icons/other-request1.png",
    columns: [
      { key: "no", label: "No." },
      { key: "code", label: "Code" },
      { key: "dateReceived", label: "Date Received" },
      { key: "particulars", label: "Particulars" },
      { key: "status", label: "Status" },
    ],
  },
];
