import { FormEvent, useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  api,
  ApiError,
  type ActivityEntry,
  type Task,
} from "../api/client";
import { ActivityLog } from "../components/ActivityLog";
import { TaskDetailSkeleton } from "../components/Skeleton";
import { useAuth } from "../context/AuthContext";

export function TaskDetailPage() {
  const { id } = useParams<{ id: string }>();
  const taskId = Number(id);
  const { logout } = useAuth();
  const navigate = useNavigate();

  const [task, setTask] = useState<Task | null>(null);
  const [activity, setActivity] = useState<ActivityEntry[]>([]);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [activityLoading, setActivityLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const loadTask = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.getTask(taskId);
      setTask(data);
      setTitle(data.title);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        logout();
        navigate("/login");
        return;
      }
      setError(err instanceof ApiError ? err.message : "Failed to load task");
    } finally {
      setLoading(false);
    }
  }, [taskId, logout, navigate]);

  const loadActivity = useCallback(async () => {
    setActivityLoading(true);
    try {
      const data = await api.getActivity(taskId);
      setActivity(data);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        logout();
        navigate("/login");
        return;
      }
      setActionError(
        err instanceof ApiError ? err.message : "Failed to load activity",
      );
    } finally {
      setActivityLoading(false);
    }
  }, [taskId, logout, navigate]);

  const loadAll = useCallback(async () => {
    await Promise.all([loadTask(), loadActivity()]);
  }, [loadTask, loadActivity]);

  useEffect(() => {
    if (!Number.isFinite(taskId)) {
      setError("Invalid task ID");
      setLoading(false);
      return;
    }
    loadAll();
  }, [taskId, loadAll]);

  async function handleSaveTitle(e: FormEvent) {
    e.preventDefault();
    if (!title.trim() || !task) return;
    setSaving(true);
    setActionError(null);
    try {
      const updated = await api.updateTask(task.id, title.trim());
      setTask(updated);
      await loadActivity();
    } catch (err) {
      setActionError(
        err instanceof ApiError ? err.message : "Failed to update title",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle() {
    if (!task) return;
    setActionError(null);
    try {
      const updated = task.completed
        ? await api.toggleTask(task.id)
        : await api.completeTask(task.id);
      setTask(updated);
      await loadActivity();
    } catch (err) {
      setActionError(
        err instanceof ApiError ? err.message : "Failed to toggle status",
      );
    }
  }

  async function handleDelete() {
    if (!task) return;
    setActionError(null);
    try {
      await api.deleteTask(task.id);
      navigate("/tasks");
    } catch (err) {
      setActionError(
        err instanceof ApiError ? err.message : "Failed to delete task",
      );
    }
  }

  if (loading) {
    return <TaskDetailSkeleton />;
  }

  if (error || !task) {
    return (
      <div className="page">
        <Link to="/tasks" className="back-link">
          &larr; Back to tasks
        </Link>
        <p className="error">{error ?? "Task not found"}</p>
      </div>
    );
  }

  return (
    <div className="page">
      <Link to="/tasks" className="back-link">
        &larr; Back to tasks
      </Link>

      <header className="page-header">
        <h1>Task Detail</h1>
      </header>

      <div className="card detail-card">
        <dl className="detail-grid">
          <dt>Status</dt>
          <dd>
            <span
              className={`badge ${task.completed ? "badge-done" : "badge-pending"}`}
            >
              {task.completed ? "Completed" : "Pending"}
            </span>
          </dd>
          <dt>Created</dt>
          <dd>{new Date(task.created_at).toLocaleString()}</dd>
        </dl>

        <form onSubmit={handleSaveTitle} className="edit-title-form">
          <label htmlFor="title">Title</label>
          <div className="edit-row">
            <input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Title"}
            </button>
          </div>
        </form>

        <div className="detail-actions">
          <button type="button" onClick={handleToggle}>
            {task.completed ? "Mark as Pending" : "Mark as Completed"}
          </button>
          <button type="button" className="btn-danger" onClick={handleDelete}>
            Delete Task
          </button>
        </div>

        {actionError && <p className="error">{actionError}</p>}
      </div>

      <section className="activity-section">
        <h2>Activity Log</h2>
        <ActivityLog entries={activity} loading={activityLoading} />
      </section>
    </div>
  );
}
