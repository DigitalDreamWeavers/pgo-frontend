import React from "react";
import { CategoryCard } from "../../(incoming)/data"; // Adjust path if needed

interface CategoryHeaderProps {
    category: CategoryCard;
}

export const CategoryHeader: React.FC<CategoryHeaderProps> = ({ category }) => {
    return (
        <div className="mb-4 print:hidden">
            <h1
                className="text-3xl sm:text-4xl font-semibold text-zinc-900 dark:text-zinc-100 mb-1"
                style={{ fontFamily: "var(--font-cinzel), serif" }}
            >
                {category.name}
            </h1>
            <p className="text-zinc-600 dark:text-zinc-400">
                {category.description}
            </p>
        </div>
    );
};
