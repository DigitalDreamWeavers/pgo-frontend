import { SampleEmail, SampleNotification } from "./types";

export const SAMPLE_EMAILS: SampleEmail[] = [
  {
    id: 1,
    from: "provincial.office@tarlac.gov.ph",
    subject: "Monthly Report Submission",
    preview: "Please submit the monthly report by end of week...",
    time: "2 hours ago",
    isRead: false,
  },
  {
    id: 2,
    from: "hr@tarlac.gov.ph",
    subject: "Staff Meeting Reminder",
    preview: "Reminder: Staff meeting scheduled for tomorrow...",
    time: "5 hours ago",
    isRead: false,
  },
  {
    id: 3,
    from: "finance@tarlac.gov.ph",
    subject: "Budget Approval Required",
    preview: "Your department budget request needs approval...",
    time: "1 day ago",
    isRead: false,
  },
  {
    id: 4,
    from: "it@tarlac.gov.ph",
    subject: "System Maintenance Notice",
    preview: "Scheduled maintenance this weekend from 10 PM...",
    time: "2 days ago",
    isRead: true,
  },
  {
    id: 5,
    from: "admin@tarlac.gov.ph",
    subject: "Policy Update",
    preview: "New office policies have been updated...",
    time: "3 days ago",
    isRead: true,
  },
];

export const SAMPLE_NOTIFICATIONS: SampleNotification[] = [
  {
    id: 1,
    title: "New document received",
    message: "A new incoming document requires your review",
    time: "5 minutes ago",
    isRead: false,
  },
  {
    id: 2,
    title: "Approval pending",
    message: "3 documents are waiting for your approval",
    time: "1 hour ago",
    isRead: false,
  },
  {
    id: 3,
    title: "System update",
    message: "System maintenance scheduled for tonight",
    time: "2 hours ago",
    isRead: false,
  },
];
