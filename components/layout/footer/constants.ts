import { FooterSection, LinkItem } from "./types";

export const DEFAULT_SECTIONS: FooterSection[] = [
  {
    title: "Quick Links",
    links: [
      { label: "Dashboard", href: "#" },
      { label: "Documentation", href: "#" },
      { label: "Support", href: "#" },
      { label: "Privacy Policy", href: "#" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "API Documentation", href: "#" },
      { label: "Community", href: "#" },
      { label: "Release Notes", href: "#" },
      { label: "Status Page", href: "#" },
    ],
  },
  {
    title: "Contact",
    links: [
      { label: "support@example.com", href: "mailto:support@example.com", external: true },
      { label: "+1 (555) 123-4567", href: "#" },
      { label: "123 Government Street", href: "#" },
      { label: "Tarlac City, Philippines", href: "#" },
    ],
  },
];

export const DEFAULT_BOTTOM_LINKS: LinkItem[] = [
  { label: "Terms of Service", href: "#" },
  { label: "Privacy Policy", href: "#" },
  { label: "Cookies", href: "#" },
];
