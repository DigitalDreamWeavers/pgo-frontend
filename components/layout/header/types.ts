export interface HeaderProps {
  onSearchChange?: (query: string) => void;
  searchQuery?: string;
}

export interface SampleEmail {
  id: number;
  from: string;
  subject: string;
  preview: string;
  time: string;
  isRead: boolean;
}

export interface SampleNotification {
  id: number;
  title: string;
  message: string;
  time: string;
  isRead: boolean;
}
