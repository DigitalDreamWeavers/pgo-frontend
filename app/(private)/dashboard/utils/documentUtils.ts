import { Document } from "../types";

export function getStatusColor(status: Document["status"]): string {
    switch (status) {
        case "pending":
            return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400";
        case "in-progress":
        case "on process":
            return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400";
        case "completed":
        case "served":
        case "approved":
            return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400";
        case "for releasing":
            return "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400";
        case "rejected":
        case "disapproved":
            return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
        default:
            return "bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-400";
    }
}

export function getPriorityColor(priority: Document["priority"]): string {
    switch (priority) {
        case "low":
            return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400";
        case "medium":
            return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400";
        case "high":
            return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
        default:
            return "bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-400";
    }
}
