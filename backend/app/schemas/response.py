from typing import Generic, TypeVar, Optional
from pydantic import BaseModel

try:
    from pydantic.generics import GenericModel
except ImportError:
    class GenericModel(BaseModel):
        pass

T = TypeVar("T")

class ResponseSchema(GenericModel, Generic[T]):
    success: bool = True
    message: Optional[str] = None
    data: Optional[T] = None
