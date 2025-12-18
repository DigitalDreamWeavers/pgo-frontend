export interface LinkItem {
  label: string;
  href: string;
  external?: boolean;
}

export interface FooterSection {
  title: string;
  links?: LinkItem[];
}

export interface FooterProps {
  sections?: FooterSection[];
  bottomLinks?: LinkItem[];
  currentYear?: number;
}
