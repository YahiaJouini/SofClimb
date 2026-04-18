from typing import Generic, TypeVar
from pydantic import BaseModel

try:
    from pydantic.generics import GenericModel
except ImportError:

    class GenericModel(BaseModel):
        pass


T = TypeVar("T")


class ResponseSchema(GenericModel, Generic[T]):
    success: bool = True
    message: str | None = None
    data: T | None = None
