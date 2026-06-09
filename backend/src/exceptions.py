class AppException(Exception):
    """Base exception for application errors."""

    error_code: str = "INTERNAL_ERROR"
    status_code: int = 500

    def __init__(self, message: str):
        self.message = message
        super().__init__(message)


class TaskNotFound(AppException):
    error_code = "NOT_FOUND"
    status_code = 404

    def __init__(self, task_id: int):
        self.task_id = task_id
        super().__init__(f"Task {task_id} not found")


class InvalidCredentials(AppException):
    error_code = "UNAUTHORIZED"
    status_code = 401

    def __init__(self) -> None:
        super().__init__("Invalid email or password")


class AuthenticationRequired(AppException):
    error_code = "UNAUTHORIZED"
    status_code = 401

    def __init__(self) -> None:
        super().__init__("Authentication required")


class InvalidToken(AppException):
    error_code = "UNAUTHORIZED"
    status_code = 401

    def __init__(self) -> None:
        super().__init__("Invalid or expired token")


class DuplicateTaskTitle(AppException):
    error_code = "DUPLICATE_TITLE"
    status_code = 409

    def __init__(self, title: str):
        self.title = title
        super().__init__(f"A task with title '{title}' already exists")
