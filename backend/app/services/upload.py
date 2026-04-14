import uuid
import shutil
from pathlib import Path
from typing import BinaryIO

from app.core.exceptions import InvalidFileType, FileTooLargeException
from app.schemas.upload import UploadResponse


class UploadService:
    def __init__(
        self, base_upload_dir: Path = Path("uploads"), max_size: int = 5 * 1024 * 1024
    ):
        self.base_upload_dir = base_upload_dir
        self.max_size = max_size
        self.allowed_types = {
            "image/jpeg",
            "image/png",
            "application/pdf",
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        }

    def _ensure_upload_dir(self, directory: Path) -> None:
        directory.mkdir(parents=True, exist_ok=True)

    def _generate_filename(self, original_filename: str) -> str:
        extension = Path(original_filename).suffix
        return f"{uuid.uuid4()}{extension}"

    def _validate(
        self, original_filename: str | None, content_type: str | None, size: int
    ) -> tuple[str, str]:
        if not original_filename:
            raise InvalidFileType(detail="File must have a filename")

        extension = Path(original_filename).suffix
        if not extension:
            raise InvalidFileType(detail="File must have an extension")

        if not content_type or content_type not in self.allowed_types:
            raise InvalidFileType(detail="Invalid file type")

        if size > self.max_size:
            raise FileTooLargeException()

        return original_filename, content_type

    def _get_file_type_category(self, content_type: str) -> str:
        if content_type.startswith("image/"):
            return "images"
        elif content_type == "application/pdf":
            return "documents"
        return "others"

    def save_file(
        self,
        file_stream: BinaryIO,
        original_filename: str | None,
        content_type: str | None,
        size: int,
        user_id: str,
    ) -> UploadResponse:
        valid_filename, valid_content_type = self._validate(
            original_filename, content_type, size
        )

        filename = self._generate_filename(valid_filename)
        category = self._get_file_type_category(valid_content_type)

        user_upload_dir = self.base_upload_dir / str(user_id) / category
        self._ensure_upload_dir(user_upload_dir)

        file_path = user_upload_dir / filename

        with file_path.open("wb") as buffer:
            shutil.copyfileobj(file_stream, buffer)

        return UploadResponse(
            filename=filename,
            path=str(file_path),
            url=f"/files/{user_id}/{category}/{filename}",
            content_type=valid_content_type,
            size=size,
        )
