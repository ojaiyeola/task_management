from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Dict, List, Optional


def _status(completed: bool) -> str:
    return "completed" if completed else "pending"


@dataclass
class Task:
    id: int
    title: str
    completed: bool
    created_at: datetime
    activity: List[dict] = field(default_factory=list)


class TaskStore:
    def __init__(self) -> None:
        self._tasks: Dict[int, Task] = {}
        self._next_id = 1

    def list_tasks(self) -> List[Task]:
        return sorted(self._tasks.values(), key=lambda t: t.id)

    def get_task(self, task_id: int) -> Optional[Task]:
        return self._tasks.get(task_id)

    def title_exists(self, title: str, exclude_id: Optional[int] = None) -> bool:
        normalized = title.casefold()
        for task in self._tasks.values():
            if exclude_id is not None and task.id == exclude_id:
                continue
            if task.title.casefold() == normalized:
                return True
        return False

    def create_task(self, title: str) -> Task:
        task = Task(
            id=self._next_id,
            title=title,
            completed=False,
            created_at=datetime.now(timezone.utc),
        )
        self._log_status_activity(task, None, "pending")
        self._tasks[task.id] = task
        self._next_id += 1
        return task

    def update_title(self, task_id: int, title: str) -> Optional[Task]:
        task = self._tasks.get(task_id)
        if not task:
            return None
        if task.title == title:
            return task
        old_title = task.title
        task.title = title
        self._log_title_activity(task, old_title, title)
        return task

    def complete_task(self, task_id: int) -> Optional[Task]:
        task = self._tasks.get(task_id)
        if not task:
            return None
        old = _status(task.completed)
        task.completed = True
        self._log_status_activity(task, old, _status(task.completed))
        return task

    def toggle_complete(self, task_id: int) -> Optional[Task]:
        task = self._tasks.get(task_id)
        if not task:
            return None
        old = _status(task.completed)
        task.completed = not task.completed
        self._log_status_activity(task, old, _status(task.completed))
        return task

    def delete_task(self, task_id: int) -> bool:
        if task_id not in self._tasks:
            return False
        del self._tasks[task_id]
        return True

    def get_stats(self) -> dict:
        tasks = list(self._tasks.values())
        completed = sum(1 for t in tasks if t.completed)
        total = len(tasks)
        return {"total": total, "completed": completed, "pending": total - completed}

    def get_activity(self, task_id: int) -> Optional[List[dict]]:
        task = self._tasks.get(task_id)
        if not task:
            return None
        return list(task.activity)

    def _log_status_activity(
        self, task: Task, old_status: Optional[str], new_status: str
    ) -> None:
        task.activity.append(
            {
                "timestamp": datetime.now(timezone.utc),
                "action": "created" if old_status is None else "status_changed",
                "old_status": old_status,
                "new_status": new_status,
                "old_title": None,
                "new_title": None,
            }
        )

    def _log_title_activity(self, task: Task, old_title: str, new_title: str) -> None:
        task.activity.append(
            {
                "timestamp": datetime.now(timezone.utc),
                "action": "title_changed",
                "old_status": None,
                "new_status": None,
                "old_title": old_title,
                "new_title": new_title,
            }
        )


store = TaskStore()
