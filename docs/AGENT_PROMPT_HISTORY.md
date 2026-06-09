# Agent Prompt History — Task Management Project

This document records the user prompts that guided development of the task management take-home project in Cursor.

- **Repository:** [ojaiyeola/task_management](https://github.com/ojaiyeola/task_management)
- **Branch:** `ai_prompts`
- **Transcript source:** Cursor agent session transcript
- **Total unique prompts:** 36

Prompts are listed in chronological order. Consecutive duplicate prompts were collapsed into a single entry.

---

## Prompt 1

### Request

```text
Please confirm receipt of this take-home exam. You have 2 hours to complete it, from 10am EST to 12pm EST.

Hi Funmbi,

You'll build a lightweight task management app with the following features:
- A Python or Node.js based backend (libraries like Express and FastAPI allowed) that supports task creation, completion, deletion, and statistics
- A TypeScript React frontend that interacts with the backend API
- A Dockerized environment that allows everything to be run via docker-compose

These are Minimum Requirements. Try to impress us with the backend, frontend and additional features.

---

Requirements

1. Backend

Build a RESTful API with the following endpoints:

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /tasks | List all tasks |
| POST | /tasks | Create a task |
| GET | /tasks/<id> | Get task detail |
| PUT | /tasks/<id>/complete | Mark a task as completed |
| DELETE | /tasks/<id> | Delete a task |
| GET | /tasks/stats | Return stats (total, completed, pending) |
| GET | /tasks/<id>/activity | Return activity log entries for that task |
| POST | /auth/login | Login |

Task fields:
{
  "id": int or string,
  "title": string,
  "completed": boolean
}

Notes:
- Tasks can be stored in memory (e.g., an in-memory map or list). No database is required.
- Validate incoming requests and return appropriate error messages (e.g., 404 on missing ID).
- Port: expose the app on port 3001 in Docker.

---

2. Frontend (TypeScript React)

Create a web UI with the following:

Login Page
- Email and password inputs
- Call /auth/login
- Return a token and save it
- Redirect to task list
- Show error for invalid credentials

Task List Page
- Display paginated list of tasks with title and completed status
- Next and previous pagination controls
- Form/input to add a new task
- Buttons to edit, toggle completed, and delete
- Visible statistics section: Total tasks, Completed tasks, Pending tasks (fetched from /tasks/stats)
- Clicking a task opens the task detail page
- Show loading and error states

Task Detail Page
- Show title
- Show completed status
- Show created time
- Allow editing title
- Allow toggling completed
- Allow deleting the task
- Show activity log (from /tasks/<id>/activity)
- Each entry shows timestamp, old status, new status
- Update UI after edits

Notes:
- Use React Router for navigation
- API requests must include login auth validation
- Expose the frontend on port 3000 with Docker

---

3. Dockerization

Package both backend and frontend using Docker:
- Include a Dockerfile for the backend
- Include a Dockerfile for the frontend
- Include a working docker-compose.yml that:
  - Builds both services
  - Ensures the frontend can communicate with the backend
  - Allows the app to be run with: docker-compose up --build

---

Sample API Usage

# Add a task
curl -X POST http://localhost:5000/tasks -H "Content-Type: application/json" -d '{"title": "Write report"}'

# List tasks
curl http://localhost:5000/tasks

# Mark a task as complete
curl -X PUT http://localhost:5000/tasks/1/complete

# Delete a task
curl -X DELETE http://localhost:5000/tasks/1

# Get stats
curl http://localhost:5000/tasks/stats

---

Deliverables

Please submit either:
- A GitHub repo (public or private with access), OR
- A ZIP file containing:
  - backend/ with src code and Dockerfile
  - frontend/ with your frontend code and Dockerfile
  - A top-level docker-compose.yml
  - A README.md with:
    - How to build and run the app
    - Any assumptions or simplifications you made
    - Answers to these brief questions:
      - How did you handle API errors?
      - What tests would you write if given more time?
      - What would you improve with 1 extra hour?

---

Optional

Feel free to include one or two example tests (unit or integration) to show how you'd approach testing the API. Totally optional, but appreciated.

---

Time Expectation

This challenge is scoped for ~2 hours of work. Don't worry about polish or perfect structure — we're more interested in how you approach problems and structure code.
```

### Outcome

Confirmed receipt; created implementation plan for FastAPI + React + Docker Compose take-home.

---

## Prompt 2

### Request

```text
Task Management Take-Home — Implementation Plan

Implement the plan as specified, it is attached for your reference. Do NOT edit the plan file itself.

To-do's from the plan have already been created. Do not create them again. Mark them as in_progress as you work, starting with the first one. Don't stop until you have completed all the to-dos.
```

### Outcome

User approved attached implementation plan and requested execution without editing the plan file.

---

## Prompt 3

### Request

```text
Implement the plan as specified, it is attached for your reference. Do NOT edit the plan file itself.

To-do's from the plan have already been created. Do not create them again. Mark them as in_progress as you work, starting with the first one. Don't stop until you have completed all the to-dos.
```

### Outcome

Implemented full project from plan: backend, frontend, Docker, README, and tests.

---

## Prompt 4

### Request

```text
what does this mean: Local pytest couldn't run due to Python 3.14 incompatibility with pydantic; tests should run inside Docker:
```

### Outcome

Explained Python 3.14 vs Pydantic issue and Docker/local test alternatives.

---

## Prompt 5

### Request

```text
i am trying to run docket in the terminal and it can't find docker compose
```

### Outcome

Diagnosed missing Docker installation; provided install and `docker compose` instructions.

---

## Prompt 6

### Request

```text
how do i get the front end to run?
```

### Outcome

Explained how to run the frontend locally and via Docker; fixed nginx frontend Dockerfile.

---

## Prompt 7

### Request

```text
for option 1 since my backend is already running how do i start the front end
```

### Outcome

Instructions to start only the frontend service when backend is already running.

---

## Prompt 8

### Request

```text
what does this mean : RUD + stats + activity all work with auth header
```

### Outcome

Explained CRUD + stats + activity checklist item and auth header requirement.

---

## Prompt 9

### Request

```text
for pagination how many tasks per page( how would we force pagination to display
```

### Outcome

Explained pagination (5/page) and how to trigger controls with 6+ tasks.

---

## Prompt 10

### Request

```text
why use jose for JW
```

### Outcome

Explained why python-jose was chosen for JWT in FastAPI.

---

## Prompt 11

### Request

```text
if we were to use PyJWT what are its benefits over jose
```

### Outcome

Compared PyJWT vs python-jose benefits.

---

## Prompt 12

### Request

```text
what does this mean: Consistent loading skeletons on frontend
```

### Outcome

Explained loading skeleton UI pattern vs current text-based loading states.

---

## Prompt 13

### Request

```text
how do i run the tests written and why were those specific tests written
```

### Outcome

Documented how to run tests and rationale for chosen test cases.

---

## Prompt 14

### Request

```text
update the @backend/tests/test_tasks.py:113-116 to work for any task id that is not in the existing list of tasks created and not hardcoded
```

### Outcome

Updated 404 test to derive missing task ID dynamically from existing tasks.

---

## Prompt 15

### Request

```text
in the main tasl page update the status counter such that if you select pending or completed it would only show those specific tasks , and total would show all tasks
```

### Outcome

Added clickable stats filters (Total / Completed / Pending) on task list.

---

## Prompt 16

### Request

```text
use a lighter shade of blue for when hovering over the stats banner
```

### Outcome

Lightened stats banner hover color in CSS.

---

## Prompt 17

### Request

```text
add validation for empty title when trying to add a task
```

### Outcome

Added empty-title validation on frontend and backend.

---

## Prompt 18

### Request

```text
@task_management_exam_3615ab1e.plan.md (169)  implement this
```

### Outcome

Implemented consistent loading skeletons across task list, stats, detail, and activity views.

---

## Prompt 19

### Request

```text
change the complete to be a bullet and move it to the left of the text and then the edit should be the pen icon and delete the trasj icon and move it to the right of the title
```

### Outcome

Redesigned task row: completion bullet left, pen/trash icons right of title.

---

## Prompt 20

### Request

```text
i still want to see the status of the task so bring back the status icon
```

### Outcome

Restored Completed/Pending status badge on task rows.

---

## Prompt 21

### Request

```text
implement a search for task feature
```

### Outcome

Implemented client-side task search with clear button and filter integration.

---

## Prompt 22

### Request

```text
make the add task a plus icon and make the search width smaller
```

### Outcome

Changed add-task button to plus icon; narrowed search bar width.

---

## Prompt 23

### Request

```text
for error handling Use custom exception classes and a global exception handler like this:
# exceptions.py
class TaskNotFound(Exception):
    def __init__(self, task_id: int):
        self.task_id = task_id

# main.py
@app.exception_handler(TaskNotFound)
def task_not_found_handler(request, exc: TaskNotFound):
    return JSONResponse(
        status_code=404,
        content={"error": "NOT_FOUND", "message": f"Task {exc.task_id} not found"}
    )
```

### Outcome

Refactored API errors to custom exceptions and global handlers.

---

## Prompt 24

### Request

```text
how do i run the tests
```

### Outcome

Provided concise instructions for running tests via Docker or local Python 3.12.

---

## Prompt 25

### Request

```text
Use Pydantic Settings for a single, validated config object:
```

### Outcome

Added Pydantic Settings (`config.py`) for centralized validated configuration.

---

## Prompt 26

### Request

```text
add these edge cases to the tests:
Task edge cases:
  ✗ Title with only whitespace
  ✗ Complete an already-completed task
  ✗ Toggle after delete
  ✗ Delete then GET → 404
```

### Outcome

Added edge-case tests: whitespace title, double-complete, toggle after delete, delete then GET.

---

## Prompt 27

### Request

```text
does this exist? | GET | /tasks/stats | Return stats (total, completed, pending) |
```

### Outcome

Confirmed `GET /tasks/stats` exists and documented usage.

---

## Prompt 28

### Request

```text
change pagination to be back and forth arrow < >
```

### Outcome

Changed pagination controls to `<` and `>` arrow buttons.

---

## Prompt 29

### Request

```text
@backend/src/main.py:29-34 what does this do?
```

### Outcome

Explained `AppException` global handler in `main.py`.

---

## Prompt 30

### Request

```text
why is the hover of the stats banner still dark blue even though i chnaged it to a very light blue?
```

### Outcome

Fixed stats hover specificity so light blue hover is not overridden by global button styles.

---

## Prompt 31

### Request

```text
update activity log to include when the title of the task changes
```

### Outcome

Extended activity log to record and display title changes.

---

## Prompt 32

### Request

```text
update code to not allow for duplicate titles of taks
```

### Outcome

Blocked duplicate task titles (case-insensitive) with HTTP 409.

---

## Prompt 33

### Request

```text
currently is the navigation form page to page handled by react router
```

### Outcome

Confirmed page navigation is handled by React Router.

---

## Prompt 34

### Request

```text
clean up the readme with updated changes to the repo
```

### Outcome

Rewrote README to reflect all current features, config, tests, and exam Q&A.

---

## Prompt 35

### Request

```text
push this folder to my github repo https://github.com/ojaiyeola
```

### Outcome

Initialized git repo, committed project, created and pushed to https://github.com/ojaiyeola/task_management.

---

## Prompt 36

### Request

```text
in this new branch create a doc with the history of the agent prompts for this task management project
```

### Outcome

Created this prompt history document on the `ai_prompts` branch.

---

## Summary by theme

| Theme | Prompts |
|-------|---------|
| Initial build & planning | 1–3 |
| Docker / local dev troubleshooting | 4–7 |
| Learning & exam checklist questions | 8–13 |
| Tests | 14, 24–26 |
| Frontend UX (filters, search, icons, skeletons, pagination) | 15–22, 28, 30 |
| Backend architecture (errors, settings, duplicates, activity) | 23, 25, 31–32 |
| Documentation & delivery | 33–36 |
