import type { TaskStats } from "../api/client";
import { StatsBannerSkeleton } from "./Skeleton";

export type TaskFilter = "all" | "completed" | "pending";

interface StatsBannerProps {
  stats: TaskStats | null;
  loading?: boolean;
  activeFilter: TaskFilter;
  onFilterChange: (filter: TaskFilter) => void;
}

export function StatsBanner({
  stats,
  loading,
  activeFilter,
  onFilterChange,
}: StatsBannerProps) {
  if (loading) {
    return <StatsBannerSkeleton />;
  }

  if (!stats) {
    return null;
  }

  const items: { filter: TaskFilter; value: number; label: string }[] = [
    { filter: "all", value: stats.total, label: "Total" },
    { filter: "completed", value: stats.completed, label: "Completed" },
    { filter: "pending", value: stats.pending, label: "Pending" },
  ];

  return (
    <div className="stats-banner">
      {items.map(({ filter, value, label }) => (
        <button
          key={filter}
          type="button"
          className={`stat stat-filter ${activeFilter === filter ? "stat-active" : ""}`}
          onClick={() => onFilterChange(filter)}
          aria-pressed={activeFilter === filter}
        >
          <span className="stat-value">{value}</span>
          <span className="stat-label">{label}</span>
        </button>
      ))}
    </div>
  );
}
