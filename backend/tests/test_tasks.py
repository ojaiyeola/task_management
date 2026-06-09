from fastapi.testclient import TestClient

from src.config import settings
from src.main import app

client = TestClient(app)

DEMO_EMAIL = settings.demo_email
DEMO_PASSWORD = settings.demo_password


def get_token() -> str:
    response = client.post(
        "/auth/login",
        json={"email": DEMO_EMAIL, "password": DEMO_PASSWORD},
    )
    assert response.status_code == 200
    return response.json()["token"]


def auth_headers(token: str) -> dict:
    return {"Authorization": f"Bearer {token}"}


def test_login_returns_token():
    response = client.post(
        "/auth/login",
        json={"email": DEMO_EMAIL, "password": DEMO_PASSWORD},
    )
    assert response.status_code == 200
    assert "token" in response.json()


def test_login_invalid_credentials():
    response = client.post(
        "/auth/login",
        json={"email": "wrong@example.com", "password": "wrong"},
    )
    assert response.status_code == 401


def test_protected_route_requires_auth():
    response = client.get("/tasks")
    assert response.status_code == 401


def test_create_and_get_task():
    token = get_token()
    headers = auth_headers(token)

    create_response = client.post(
        "/tasks",
        json={"title": "Write report"},
        headers=headers,
    )
    assert create_response.status_code == 201
    task = create_response.json()
    assert task["title"] == "Write report"
    assert task["completed"] is False
    assert "created_at" in task

    get_response = client.get(f"/tasks/{task['id']}", headers=headers)
    assert get_response.status_code == 200
    assert get_response.json()["id"] == task["id"]


def test_stats_reflect_task_counts():
    token = get_token()
    headers = auth_headers(token)

    stats_before = client.get("/tasks/stats", headers=headers).json()

    create_response = client.post(
        "/tasks",
        json={"title": "Stats test task"},
        headers=headers,
    )
    task_id = create_response.json()["id"]

    stats_after_create = client.get("/tasks/stats", headers=headers).json()
    assert stats_after_create["total"] == stats_before["total"] + 1
    assert stats_after_create["pending"] == stats_before["pending"] + 1

    client.put(f"/tasks/{task_id}/complete", headers=headers)

    stats_after_complete = client.get("/tasks/stats", headers=headers).json()
    assert stats_after_complete["completed"] == stats_before["completed"] + 1


def test_complete_task_records_activity():
    token = get_token()
    headers = auth_headers(token)

    create_response = client.post(
        "/tasks",
        json={"title": "Activity test"},
        headers=headers,
    )
    task_id = create_response.json()["id"]

    client.put(f"/tasks/{task_id}/complete", headers=headers)

    activity_response = client.get(
        f"/tasks/{task_id}/activity",
        headers=headers,
    )
    assert activity_response.status_code == 200
    entries = activity_response.json()
    assert len(entries) >= 2
    status_entry = next(e for e in entries if e["action"] == "status_changed")
    assert status_entry["old_status"] == "pending"
    assert status_entry["new_status"] == "completed"


def test_get_missing_task_returns_404():
    token = get_token()
    headers = auth_headers(token)

    list_response = client.get("/tasks", headers=headers)
    assert list_response.status_code == 200
    existing_ids = {task["id"] for task in list_response.json()}

    missing_id = max(existing_ids, default=0) + 1

    response = client.get(f"/tasks/{missing_id}", headers=headers)
    assert response.status_code == 404
    body = response.json()
    assert body["error"] == "NOT_FOUND"
    assert body["message"] == f"Task {missing_id} not found"


def test_create_task_with_whitespace_only_title_returns_422():
    token = get_token()
    headers = auth_headers(token)

    response = client.post(
        "/tasks",
        json={"title": "   "},
        headers=headers,
    )
    assert response.status_code == 422
    body = response.json()
    assert body["error"] == "VALIDATION_ERROR"
    assert "Title cannot be empty" in body["message"]


def test_complete_already_completed_task():
    token = get_token()
    headers = auth_headers(token)

    create_response = client.post(
        "/tasks",
        json={"title": "Already done"},
        headers=headers,
    )
    task_id = create_response.json()["id"]

    first_complete = client.put(
        f"/tasks/{task_id}/complete",
        headers=headers,
    )
    assert first_complete.status_code == 200
    assert first_complete.json()["completed"] is True

    second_complete = client.put(
        f"/tasks/{task_id}/complete",
        headers=headers,
    )
    assert second_complete.status_code == 200
    assert second_complete.json()["completed"] is True

    activity_response = client.get(
        f"/tasks/{task_id}/activity",
        headers=headers,
    )
    entries = activity_response.json()
    status_entries = [e for e in entries if e["action"] == "status_changed"]
    assert status_entries[-1]["old_status"] == "completed"
    assert status_entries[-1]["new_status"] == "completed"


def test_create_duplicate_title_returns_409():
    token = get_token()
    headers = auth_headers(token)

    client.post("/tasks", json={"title": "Unique task"}, headers=headers)

    response = client.post(
        "/tasks",
        json={"title": "Unique task"},
        headers=headers,
    )
    assert response.status_code == 409
    body = response.json()
    assert body["error"] == "DUPLICATE_TITLE"
    assert "already exists" in body["message"]


def test_create_duplicate_title_case_insensitive_returns_409():
    token = get_token()
    headers = auth_headers(token)

    client.post("/tasks", json={"title": "My Task"}, headers=headers)

    response = client.post(
        "/tasks",
        json={"title": "my task"},
        headers=headers,
    )
    assert response.status_code == 409


def test_update_title_to_duplicate_returns_409():
    token = get_token()
    headers = auth_headers(token)

    client.post("/tasks", json={"title": "First task"}, headers=headers)
    second = client.post(
        "/tasks",
        json={"title": "Second task"},
        headers=headers,
    )
    task_id = second.json()["id"]

    response = client.put(
        f"/tasks/{task_id}",
        json={"title": "First task"},
        headers=headers,
    )
    assert response.status_code == 409
    body = response.json()
    assert body["error"] == "DUPLICATE_TITLE"


def test_update_title_records_activity():
    token = get_token()
    headers = auth_headers(token)

    create_response = client.post(
        "/tasks",
        json={"title": "Original title"},
        headers=headers,
    )
    task_id = create_response.json()["id"]

    update_response = client.put(
        f"/tasks/{task_id}",
        json={"title": "Updated title"},
        headers=headers,
    )
    assert update_response.status_code == 200
    assert update_response.json()["title"] == "Updated title"

    activity_response = client.get(
        f"/tasks/{task_id}/activity",
        headers=headers,
    )
    assert activity_response.status_code == 200
    entries = activity_response.json()
    title_entry = next(e for e in entries if e["action"] == "title_changed")
    assert title_entry["old_title"] == "Original title"
    assert title_entry["new_title"] == "Updated title"


def test_toggle_after_delete_returns_404():
    token = get_token()
    headers = auth_headers(token)

    create_response = client.post(
        "/tasks",
        json={"title": "To be deleted"},
        headers=headers,
    )
    task_id = create_response.json()["id"]

    delete_response = client.delete(f"/tasks/{task_id}", headers=headers)
    assert delete_response.status_code == 204

    toggle_response = client.patch(f"/tasks/{task_id}/toggle", headers=headers)
    assert toggle_response.status_code == 404
    body = toggle_response.json()
    assert body["error"] == "NOT_FOUND"
    assert body["message"] == f"Task {task_id} not found"


def test_delete_then_get_returns_404():
    token = get_token()
    headers = auth_headers(token)

    create_response = client.post(
        "/tasks",
        json={"title": "Delete me"},
        headers=headers,
    )
    task_id = create_response.json()["id"]

    delete_response = client.delete(f"/tasks/{task_id}", headers=headers)
    assert delete_response.status_code == 204

    get_response = client.get(f"/tasks/{task_id}", headers=headers)
    assert get_response.status_code == 404
    body = get_response.json()
    assert body["error"] == "NOT_FOUND"
    assert body["message"] == f"Task {task_id} not found"
