from fastapi import APIRouter, Depends, status

from ..auth import get_current_user
from ..exceptions import DuplicateTaskTitle, TaskNotFound
from ..models import (
    ActivityEntry,
    TaskCreate,
    TaskResponse,
    TaskStats,
    TaskUpdate,
)
from ..store import store

router = APIRouter(prefix="/tasks", tags=["tasks"])


def _to_response(task) -> TaskResponse:
    return TaskResponse(
        id=task.id,
        title=task.title,
        completed=task.completed,
        created_at=task.created_at,
    )


def _get_task_or_raise(task_id: int):
    task = store.get_task(task_id)
    if not task:
        raise TaskNotFound(task_id)
    return task


@router.get("", response_model=list[TaskResponse])
def list_tasks(_user: str = Depends(get_current_user)) -> list[TaskResponse]:
    return [_to_response(t) for t in store.list_tasks()]


@router.post("", response_model=TaskResponse, status_code=status.HTTP_201_CREATED)
def create_task(
    body: TaskCreate, _user: str = Depends(get_current_user)
) -> TaskResponse:
    if store.title_exists(body.title):
        raise DuplicateTaskTitle(body.title)
    task = store.create_task(body.title)
    return _to_response(task)


@router.get("/stats", response_model=TaskStats)
def get_stats(_user: str = Depends(get_current_user)) -> TaskStats:
    return TaskStats(**store.get_stats())


@router.get("/{task_id}", response_model=TaskResponse)
def get_task(task_id: int, _user: str = Depends(get_current_user)) -> TaskResponse:
    return _to_response(_get_task_or_raise(task_id))


@router.put("/{task_id}", response_model=TaskResponse)
def update_task(
    task_id: int,
    body: TaskUpdate,
    _user: str = Depends(get_current_user),
) -> TaskResponse:
    _get_task_or_raise(task_id)
    if store.title_exists(body.title, exclude_id=task_id):
        raise DuplicateTaskTitle(body.title)
    task = store.update_title(task_id, body.title)
    return _to_response(task)


@router.put("/{task_id}/complete", response_model=TaskResponse)
def complete_task(
    task_id: int, _user: str = Depends(get_current_user)
) -> TaskResponse:
    task = store.complete_task(task_id)
    if not task:
        raise TaskNotFound(task_id)
    return _to_response(task)


@router.patch("/{task_id}/toggle", response_model=TaskResponse)
def toggle_task(
    task_id: int, _user: str = Depends(get_current_user)
) -> TaskResponse:
    task = store.toggle_complete(task_id)
    if not task:
        raise TaskNotFound(task_id)
    return _to_response(task)


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(task_id: int, _user: str = Depends(get_current_user)) -> None:
    if not store.delete_task(task_id):
        raise TaskNotFound(task_id)


@router.get("/{task_id}/activity", response_model=list[ActivityEntry])
def get_activity(
    task_id: int, _user: str = Depends(get_current_user)
) -> list[ActivityEntry]:
    _get_task_or_raise(task_id)
    activity = store.get_activity(task_id)
    return [ActivityEntry(**entry) for entry in activity]
