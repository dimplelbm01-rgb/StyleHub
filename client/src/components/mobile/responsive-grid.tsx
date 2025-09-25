import React from "react";
import { cn } from "@/lib/utils";

interface ResponsiveGridProps {
  children: React.ReactNode;
  className?: string;
  mobileCols?: number;
  tabletCols?: number;
  desktopCols?: number;
}

export const ResponsiveGrid: React.FC<ResponsiveGridProps> = ({
  children,
  className,
  mobileCols = 1,
  tabletCols = 2,
  desktopCols = 3,
}) => {
  const gridClasses = cn(
    "grid gap-4",
    {
      "grid-cols-1": mobileCols === 1,
      "grid-cols-2": mobileCols === 2,
      "grid-cols-3": mobileCols === 3,
    },
    {
      "md:grid-cols-1": tabletCols === 1,
      "md:grid-cols-2": tabletCols === 2,
      "md:grid-cols-3": tabletCols === 3,
      "md:grid-cols-4": tabletCols === 4,
    },
    {
      "lg:grid-cols-1": desktopCols === 1,
      "lg:grid-cols-2": desktopCols === 2,
      "lg:grid-cols-3": desktopCols === 3,
      "lg:grid-cols-4": desktopCols === 4,
      "lg:grid-cols-5": desktopCols === 5,
      "lg:grid-cols-6": desktopCols === 6,
    },
    className
  );

  return <div className={gridClasses}>{children}</div>;
};