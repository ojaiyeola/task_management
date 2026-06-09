interface SkeletonProps {
  className?: string;
  width?: string;
  height?: string;
}

export function Skeleton({ className = "", width, height }: SkeletonProps) {
  return (
    <span
      className={`skeleton ${className}`.trim()}
      style={{ width, height }}
      aria-hidden="true"
    />
  );
}

export function StatsBannerSkeleton() {
  return (
    <div className="stats-banner" aria-label="Loading statistics">
      {Array.from({ length: 3 }).map((_, index) => (
        <div key={index} className="stat skeleton-stat">
          <Skeleton className="skeleton-stat-value" height="1.75rem" />
          <Skeleton className="skeleton-stat-label" height="0.85rem" />
        </div>
      ))}
    </div>
  );
}

export function TaskListSkeleton({ count = 5 }: { count?: number }) {
  return (
    <ul className="task-list" aria-label="Loading tasks">
      {Array.from({ length: count }).map((_, index) => (
        <li key={index} className="task-item skeleton-task-item">
          <div className="task-row">
            <Skeleton className="skeleton-bullet" height="1.125rem" width="1.125rem" />
            <Skeleton className="skeleton-task-title" height="1.25rem" />
            <Skeleton className="skeleton-badge" height="1.5rem" width="5rem" />
            <div className="task-icon-actions">
              <Skeleton height="2rem" width="2rem" />
              <Skeleton height="2rem" width="2rem" />
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function TaskDetailSkeleton() {
  return (
    <div className="page" aria-label="Loading task details">
      <Skeleton className="skeleton-back-link" height="1rem" width="7rem" />

      <header className="page-header">
        <Skeleton height="1.75rem" width="10rem" />
      </header>

      <div className="card detail-card skeleton-detail-card">
        <dl className="detail-grid">
          <dt>
            <Skeleton height="1rem" width="3.5rem" />
          </dt>
          <dd>
            <Skeleton height="1.5rem" width="5.5rem" />
          </dd>
          <dt>
            <Skeleton height="1rem" width="4rem" />
          </dt>
          <dd>
            <Skeleton height="1rem" width="10rem" />
          </dd>
        </dl>

        <div className="edit-title-form">
          <Skeleton height="1rem" width="2.5rem" />
          <div className="edit-row">
            <Skeleton className="skeleton-title-input" height="2.25rem" />
            <Skeleton height="2.25rem" width="6rem" />
          </div>
        </div>

        <div className="detail-actions">
          <Skeleton height="2.25rem" width="9rem" />
          <Skeleton height="2.25rem" width="6.5rem" />
        </div>
      </div>

      <section className="activity-section">
        <Skeleton height="1.25rem" width="8rem" />
        <ActivityLogSkeleton />
      </section>
    </div>
  );
}

export function ActivityLogSkeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div className="activity-table skeleton-activity-table" aria-label="Loading activity">
      <div className="skeleton-activity-header">
        <Skeleton height="0.85rem" width="5rem" />
        <Skeleton height="0.85rem" width="4rem" />
        <Skeleton height="0.85rem" width="4rem" />
        <Skeleton height="0.85rem" width="4rem" />
      </div>
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="skeleton-activity-row">
          <Skeleton height="1rem" width="9rem" />
          <Skeleton height="1rem" width="4rem" />
          <Skeleton height="1rem" width="4rem" />
          <Skeleton height="1rem" width="5rem" />
        </div>
      ))}
    </div>
  );
}
