import type { ActivityEntry } from "../api/client";
import { ActivityLogSkeleton } from "./Skeleton";

interface ActivityLogProps {
  entries: ActivityEntry[];
  loading?: boolean;
}

function formatTimestamp(ts: string) {
  return new Date(ts).toLocaleString();
}

function formatAction(action: string) {
  switch (action) {
    case "created":
      return "Created";
    case "status_changed":
      return "Status changed";
    case "title_changed":
      return "Title changed";
    default:
      return action;
  }
}

function formatBefore(entry: ActivityEntry) {
  if (entry.action === "title_changed") {
    return entry.old_title ?? "—";
  }
  return entry.old_status ?? "—";
}

function formatAfter(entry: ActivityEntry) {
  if (entry.action === "title_changed") {
    return entry.new_title ?? "—";
  }
  return entry.new_status ?? "—";
}

export function ActivityLog({ entries, loading }: ActivityLogProps) {
  if (loading) {
    return <ActivityLogSkeleton />;
  }

  if (entries.length === 0) {
    return <p className="empty-state">No activity recorded yet.</p>;
  }

  return (
    <table className="activity-table">
      <thead>
        <tr>
          <th>Timestamp</th>
          <th>Action</th>
          <th>Before</th>
          <th>After</th>
        </tr>
      </thead>
      <tbody>
        {entries.map((entry, index) => (
          <tr key={`${entry.timestamp}-${index}`}>
            <td>{formatTimestamp(entry.timestamp)}</td>
            <td>{formatAction(entry.action)}</td>
            <td>{formatBefore(entry)}</td>
            <td>{formatAfter(entry)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
