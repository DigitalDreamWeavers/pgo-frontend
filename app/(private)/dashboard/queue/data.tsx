export interface CategoryCard {
  id: string;
  name: string;
  description: string;
  count: number;
  icon: string; // URL to icon image
}

export const queueCategories: CategoryCard[] = [
  {
    id: "display",
    name: "Display",
    description: "Visual presentation and signage items",
    count: 87,
    icon: "/queue_icons/display.png",
  },
  {
    id: "monitoring",
    name: "Monitoring",
    description: "Surveillance and tracking equipment",
    count: 142,
    icon: "/queue_icons/monitoring.png",
  },
  {
    id: "settings",
    name: "Settings",
    description: "Configuration and system settings",
    count: 53,
    icon: "/queue_icons/settings.png",
  },
];
