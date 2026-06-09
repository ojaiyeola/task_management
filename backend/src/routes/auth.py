from fastapi import APIRouter

from ..auth import authenticate_user, create_access_token
from ..exceptions import InvalidCredentials
from ..models import LoginRequest, LoginResponse

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login", response_model=LoginResponse)
def login(request: LoginRequest) -> LoginResponse:
    if not authenticate_user(request.email, request.password):
        raise InvalidCredentials()
    token = create_access_token(request.email)
    return LoginResponse(token=token)
