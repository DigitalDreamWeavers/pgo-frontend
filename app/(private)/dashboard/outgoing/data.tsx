export interface CategoryCard {
  id: string;
  name: string;
  description: string;
  count: number;
  icon: string; // URL to icon image
}

export const outgoingCategories: CategoryCard[] = [
  {
    id: "legal-documents",
    name: "Legal Documents",
    description: "Official legal papers and contracts",
    count: 87,
    icon: "/outgoing_icons/legal-documents.png",
  },
  {
    id: "memo",
    name: "Memo",
    description: "Memorandums and official notices",
    count: 142,
    icon: "/outgoing_icons/memo.png",
  },
  {
    id: "fuel-request",
    name: "Fuel Request",
    description: "Vehicle fuel requisition documents",
    count: 53,
    icon: "/outgoing_icons/fuel-request.png",
  },
];
