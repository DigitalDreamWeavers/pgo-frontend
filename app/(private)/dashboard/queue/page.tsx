"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAccentColor } from "../contexts/AccentColorContext";
import { queueCategories, CategoryCard } from "./data";
import Image from "next/image";

export default function QueuePage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const router = useRouter();
  const { accentColorValue } = useAccentColor();

  useEffect(() => {
    const auth = localStorage.getItem("authenticated");
    if (auth === "true") {
      setIsAuthenticated(true);
    } else {
      router.push("/");
    }
  }, [router]);

  if (!isAuthenticated) {
    return null;
  }

  return (
    <>
      {/* Page Header */}
      <div className="mb-4">
        <h1
          className="text-3xl sm:text-4xl font-semibold text-zinc-900 dark:text-zinc-100 mb-1"
          style={{ fontFamily: "var(--font-cinzel), serif" }}
        >
          Queue
        </h1>
        <p className="text-zinc-600 dark:text-zinc-400">
          Manage and monitor queued items and pending tasks
        </p>
      </div>

      {/* Queue Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {queueCategories.map((category) => (
          <div
            key={category.id}
            className="group bg-white dark:bg-zinc-900 rounded-xl border-2 border-zinc-200 dark:border-zinc-800 p-8 hover:shadow-xl transition-all cursor-pointer"
            style={{
              borderColor: accentColorValue + "40",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = accentColorValue;
              e.currentTarget.style.transform = "translateY(-4px)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = accentColorValue + "40";
              e.currentTarget.style.transform = "translateY(0)";
            }}
          >
            <div className="aspect-square flex items-center justify-center mb-6 overflow-hidden">
              <Image
                src={category.icon}
                alt={category.name}
                width={200}
                height={200}
                className="w-full h-full object-contain transition-all duration-300 group-hover:scale-110 group-hover:rotate-3"
              />
            </div>
            <h3 className="text-xl font-semibold text-zinc-900 dark:text-zinc-100 text-center">
              {category.name}
            </h3>
            <p className="text-center text-zinc-500 dark:text-zinc-400 mt-1">
              {category.count} items
            </p>
          </div>
        ))}
      </div>
    </>
  );
}
