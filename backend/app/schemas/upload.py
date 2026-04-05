from pydantic import BaseModel

class UploadResponse(BaseModel):
    filename: str
    path: str
    url: str
    content_type: str
    size: int
