from typing import Generic, Sequence, TypeVar
from pydantic import BaseModel

T = TypeVar("T")


class PaginatedResponse(BaseModel, Generic[T]):
    items: Sequence[T]
    total: int | None
    page: int | None
    size: int | None
    pages: int | None
