"use client";

import { useState, useMemo } from "react";
import { useAccentColor } from "@/contexts/AccentColorContext";

interface Task {
    id: string;
    title: string;
    date: Date;
    completed: boolean;
    priority: "low" | "medium" | "high";
}

// Mock tasks data
const initialTasks: Task[] = [
    {
        id: "1",
        title: "Review incoming documents",
        date: new Date(2026, 0, 27),
        completed: false,
        priority: "high",
    },
    {
        id: "2",
        title: "Process financial assistance requests",
        date: new Date(2026, 0, 27),
        completed: true,
        priority: "medium",
    },
    {
        id: "3",
        title: "Meeting with barangay affairs",
        date: new Date(2026, 0, 28),
        completed: false,
        priority: "high",
    },
    {
        id: "4",
        title: "Update ORM reports",
        date: new Date(2026, 0, 29),
        completed: false,
        priority: "low",
    },
    {
        id: "5",
        title: "Archive completed documents",
        date: new Date(2026, 0, 30),
        completed: false,
        priority: "medium",
    },
];

export function CalendarWithTasks() {
    const { accentColorValue } = useAccentColor();
    const [currentDate, setCurrentDate] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [tasks, setTasks] = useState<Task[]>(initialTasks);
    const [newTaskTitle, setNewTaskTitle] = useState("");
    const [newTaskPriority, setNewTaskPriority] = useState<"low" | "medium" | "high">("medium");

    // Calendar calculations
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDayOfMonth = new Date(year, month, 1);
    const lastDayOfMonth = new Date(year, month + 1, 0);
    const daysInMonth = lastDayOfMonth.getDate();
    const startingDayOfWeek = firstDayOfMonth.getDay();

    const monthNames = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
    ];

    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    // Get tasks for a specific date
    const getTasksForDate = (date: Date) => {
        return tasks.filter(task =>
            task.date.getDate() === date.getDate() &&
            task.date.getMonth() === date.getMonth() &&
            task.date.getFullYear() === date.getFullYear()
        );
    };

    // Get tasks for selected date
    const selectedDateTasks = useMemo(() => {
        return getTasksForDate(selectedDate);
    }, [selectedDate, tasks]);

    // Navigation handlers
    const goToPreviousMonth = () => {
        setCurrentDate(new Date(year, month - 1, 1));
    };

    const goToNextMonth = () => {
        setCurrentDate(new Date(year, month + 1, 1));
    };

    const goToToday = () => {
        const today = new Date();
        setCurrentDate(today);
        setSelectedDate(today);
    };

    // Task handlers
    const addTask = () => {
        if (newTaskTitle.trim()) {
            const newTask: Task = {
                id: Date.now().toString(),
                title: newTaskTitle,
                date: selectedDate,
                completed: false,
                priority: newTaskPriority,
            };
            setTasks([...tasks, newTask]);
            setNewTaskTitle("");
        }
    };

    const toggleTask = (taskId: string) => {
        setTasks(tasks.map(task =>
            task.id === taskId ? { ...task, completed: !task.completed } : task
        ));
    };

    const deleteTask = (taskId: string) => {
        setTasks(tasks.filter(task => task.id !== taskId));
    };

    const getPriorityColor = (priority: string) => {
        switch (priority) {
            case "high": return "#ef4444";
            case "medium": return "#f59e0b";
            case "low": return "#10b981";
            default: return "#6b7280";
        }
    };

    // Generate calendar days
    const calendarDays = [];

    // Empty cells before first day
    for (let i = 0; i < startingDayOfWeek; i++) {
        calendarDays.push(<div key={`empty-${i}`} className="aspect-square" />);
    }

    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        const isToday = date.toDateString() === new Date().toDateString();
        const isSelected = date.toDateString() === selectedDate.toDateString();
        const dayTasks = getTasksForDate(date);
        const hasActiveTasks = dayTasks.some(task => !task.completed);

        calendarDays.push(
            <button
                key={day}
                onClick={() => setSelectedDate(date)}
                className={`aspect-square p-2 rounded-lg text-sm font-medium transition-all relative ${isSelected
                        ? "shadow-md"
                        : "hover:bg-zinc-100 dark:hover:bg-zinc-800"
                    } ${isToday
                        ? "ring-2 ring-offset-2 ring-zinc-300 dark:ring-zinc-600"
                        : ""
                    }`}
                style={{
                    backgroundColor: isSelected ? accentColorValue + "20" : undefined,
                    color: isSelected ? accentColorValue : undefined,
                }}
            >
                <span className={isToday ? "font-bold" : ""}>{day}</span>
                {dayTasks.length > 0 && (
                    <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex gap-0.5">
                        {dayTasks.slice(0, 3).map((task, idx) => (
                            <div
                                key={idx}
                                className="w-1 h-1 rounded-full"
                                style={{ backgroundColor: task.completed ? "#9ca3af" : getPriorityColor(task.priority) }}
                            />
                        ))}
                    </div>
                )}
            </button>
        );
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Calendar */}
            <div className="lg:col-span-2 bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-sm">
                {/* Calendar Header */}
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100">
                        {monthNames[month]} {year}
                    </h2>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={goToToday}
                            className="px-3 py-1.5 text-sm font-medium rounded-lg border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                        >
                            Today
                        </button>
                        <button
                            onClick={goToPreviousMonth}
                            className="p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                        </button>
                        <button
                            onClick={goToNextMonth}
                            className="p-2 rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Day names */}
                <div className="grid grid-cols-7 gap-2 mb-2">
                    {dayNames.map(day => (
                        <div
                            key={day}
                            className="text-center text-xs font-semibold text-zinc-600 dark:text-zinc-400 py-2"
                        >
                            {day}
                        </div>
                    ))}
                </div>

                {/* Calendar grid */}
                <div className="grid grid-cols-7 gap-2">
                    {calendarDays}
                </div>
            </div>

            {/* Task Manager */}
            <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-sm">
                <div className="mb-4">
                    <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-1">
                        Tasks for {selectedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </h3>
                    <p className="text-sm text-zinc-600 dark:text-zinc-400">
                        {selectedDateTasks.length} {selectedDateTasks.length === 1 ? 'task' : 'tasks'}
                    </p>
                </div>

                {/* Add new task */}
                <div className="mb-4 space-y-2">
                    <input
                        type="text"
                        value={newTaskTitle}
                        onChange={(e) => setNewTaskTitle(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && addTask()}
                        placeholder="Add a new task..."
                        className="w-full px-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 text-sm"
                    />
                    <div className="flex gap-2">
                        <select
                            value={newTaskPriority}
                            onChange={(e) => setNewTaskPriority(e.target.value as "low" | "medium" | "high")}
                            className="flex-1 px-3 py-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-400 dark:focus:ring-zinc-600 text-sm"
                        >
                            <option value="low">Low Priority</option>
                            <option value="medium">Medium Priority</option>
                            <option value="high">High Priority</option>
                        </select>
                        <button
                            onClick={addTask}
                            className="px-4 py-2 rounded-lg font-medium text-sm text-white transition-all hover:opacity-90"
                            style={{ backgroundColor: accentColorValue || "#10b981" }}
                        >
                            Add
                        </button>
                    </div>
                </div>

                {/* Task list */}
                <div className="space-y-2 max-h-96 overflow-y-auto">
                    {selectedDateTasks.length === 0 ? (
                        <div className="text-center py-8 text-zinc-500 dark:text-zinc-400 text-sm">
                            No tasks for this day
                        </div>
                    ) : (
                        selectedDateTasks.map((task) => (
                            <div
                                key={task.id}
                                className="flex items-start gap-3 p-3 rounded-lg border border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors"
                            >
                                <button
                                    onClick={() => toggleTask(task.id)}
                                    className="mt-0.5 flex-shrink-0"
                                >
                                    <div
                                        className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${task.completed
                                                ? "bg-zinc-400 border-zinc-400"
                                                : "border-zinc-300 dark:border-zinc-600 hover:border-zinc-400"
                                            }`}
                                    >
                                        {task.completed && (
                                            <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                            </svg>
                                        )}
                                    </div>
                                </button>
                                <div className="flex-1 min-w-0">
                                    <p
                                        className={`text-sm font-medium ${task.completed
                                                ? "line-through text-zinc-500 dark:text-zinc-400"
                                                : "text-zinc-900 dark:text-zinc-100"
                                            }`}
                                    >
                                        {task.title}
                                    </p>
                                    <div className="flex items-center gap-2 mt-1">
                                        <span
                                            className="inline-block px-2 py-0.5 rounded text-xs font-medium text-white"
                                            style={{ backgroundColor: getPriorityColor(task.priority) }}
                                        >
                                            {task.priority}
                                        </span>
                                    </div>
                                </div>
                                <button
                                    onClick={() => deleteTask(task.id)}
                                    className="flex-shrink-0 p-1 rounded hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 transition-colors"
                                >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
