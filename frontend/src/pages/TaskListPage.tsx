import { FormEvent, useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, ApiError, type Task, type TaskStats } from "../api/client";
import { Pagination } from "../components/Pagination";
import { StatsBanner, type TaskFilter } from "../components/StatsBanner";
import { PenIcon, PlusIcon, SearchIcon, TrashIcon } from "../components/Icons";
import { TaskListSkeleton } from "../components/Skeleton";
import { useAuth } from "../context/AuthContext";

const PAGE_SIZE = 5;

export function TaskListPage() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [stats, setStats] = useState<TaskStats | null>(null);
  const [page, setPage] = useState(1);
  const [newTitle, setNewTitle] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [filter, setFilter] = useState<TaskFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setStatsLoading(true);
    setError(null);
    try {
      const [tasksData, statsData] = await Promise.all([
        api.getTasks(),
        api.getStats(),
      ]);
      setTasks(tasksData);
      setStats(statsData);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        logout();
        navigate("/login");
        return;
      }
      setError(err instanceof ApiError ? err.message : "Failed to load tasks");
    } finally {
      setLoading(false);
      setStatsLoading(false);
    }
  }, [logout, navigate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const searchTerm = searchQuery.trim().toLowerCase();

  const filteredTasks = tasks.filter((task) => {
    if (filter === "completed" && !task.completed) return false;
    if (filter === "pending" && task.completed) return false;
    if (searchTerm && !task.title.toLowerCase().includes(searchTerm)) {
      return false;
    }
    return true;
  });

  const totalPages = Math.max(1, Math.ceil(filteredTasks.length / PAGE_SIZE));
  const paginatedTasks = filteredTasks.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE,
  );

  useEffect(() => {
    setPage(1);
  }, [filter, searchQuery]);

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) {
      setActionError("Title cannot be empty");
      return;
    }
    setActionError(null);
    try {
      await api.createTask(newTitle.trim());
      setNewTitle("");
      await loadData();
      setPage(Math.ceil((tasks.length + 1) / PAGE_SIZE));
    } catch (err) {
      setActionError(
        err instanceof ApiError ? err.message : "Failed to create task",
      );
    }
  }

  async function handleToggle(task: Task) {
    setActionError(null);
    try {
      if (task.completed) {
        await api.toggleTask(task.id);
      } else {
        await api.completeTask(task.id);
      }
      await loadData();
    } catch (err) {
      setActionError(
        err instanceof ApiError ? err.message : "Failed to update task",
      );
    }
  }

  async function handleDelete(id: number) {
    setActionError(null);
    try {
      await api.deleteTask(id);
      await loadData();
    } catch (err) {
      setActionError(
        err instanceof ApiError ? err.message : "Failed to delete task",
      );
    }
  }

  function startEdit(task: Task) {
    setEditingId(task.id);
    setEditTitle(task.title);
  }

  async function saveEdit(id: number) {
    if (!editTitle.trim()) return;
    setActionError(null);
    try {
      await api.updateTask(id, editTitle.trim());
      setEditingId(null);
      await loadData();
    } catch (err) {
      setActionError(
        err instanceof ApiError ? err.message : "Failed to update task",
      );
    }
  }

  return (
    <div className="page">
      <header className="page-header">
        <h1>Tasks</h1>
        <button type="button" className="btn-secondary" onClick={logout}>
          Logout
        </button>
      </header>

      <StatsBanner
        stats={stats}
        loading={statsLoading}
        activeFilter={filter}
        onFilterChange={setFilter}
      />

      <div className="task-toolbar">
        <div className="task-search">
          <SearchIcon className="task-search-icon" />
          <input
            type="search"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search tasks"
          />
          {searchQuery && (
            <button
              type="button"
              className="task-search-clear"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>

        <form className="add-task-form" onSubmit={handleCreate}>
          <input
            type="text"
            placeholder="Add a new task..."
            value={newTitle}
            onChange={(e) => {
              setNewTitle(e.target.value);
              if (actionError) setActionError(null);
            }}
            aria-invalid={actionError === "Title cannot be empty"}
          />
          <button
            type="submit"
            className="add-task-btn"
            disabled={!newTitle.trim()}
            aria-label="Add task"
          >
            <PlusIcon />
          </button>
        </form>
      </div>

      {actionError && <p className="error">{actionError}</p>}

      {loading ? (
        <TaskListSkeleton count={PAGE_SIZE} />
      ) : error ? (
        <p className="error">{error}</p>
      ) : tasks.length === 0 ? (
        <p className="empty-state">No tasks yet. Add one above!</p>
      ) : filteredTasks.length === 0 ? (
        <p className="empty-state">
          {searchTerm
            ? `No tasks match "${searchQuery.trim()}".`
            : `No ${filter === "completed" ? "completed" : "pending"} tasks.`}
        </p>
      ) : (
        <>
          <ul className="task-list">
            {paginatedTasks.map((task) => (
              <li key={task.id} className="task-item">
                {editingId === task.id ? (
                  <div className="edit-row">
                    <input
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      autoFocus
                    />
                    <button type="button" onClick={() => saveEdit(task.id)}>
                      Save
                    </button>
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() => setEditingId(null)}
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <div className="task-row">
                    <button
                      type="button"
                      className="task-complete-btn"
                      onClick={() => handleToggle(task)}
                      aria-label={
                        task.completed
                          ? "Mark task as pending"
                          : "Mark task as completed"
                      }
                    >
                      <span
                        className={`task-bullet ${task.completed ? "checked" : ""}`}
                      />
                    </button>
                    <Link to={`/tasks/${task.id}`} className="task-title-link">
                      <span
                        className={`task-title ${task.completed ? "completed" : ""}`}
                      >
                        {task.title}
                      </span>
                    </Link>
                    <span
                      className={`badge ${task.completed ? "badge-done" : "badge-pending"}`}
                    >
                      {task.completed ? "Completed" : "Pending"}
                    </span>
                    <div className="task-icon-actions">
                      <button
                        type="button"
                        className="icon-btn"
                        onClick={() => startEdit(task)}
                        aria-label="Edit task"
                      >
                        <PenIcon />
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn-danger"
                        onClick={() => handleDelete(task.id)}
                        aria-label="Delete task"
                      >
                        <TrashIcon />
                      </button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
          <Pagination
            page={page}
            totalPages={totalPages}
            onPrevious={() => setPage((p) => Math.max(1, p - 1))}
            onNext={() => setPage((p) => Math.min(totalPages, p + 1))}
          />
        </>
      )}
    </div>
  );
}
