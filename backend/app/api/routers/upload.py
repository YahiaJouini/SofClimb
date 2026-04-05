import io
from fastapi import APIRouter, Depends, UploadFile, File
from app.services.upload import UploadService
from app.api.dependencies.auth import require_auth
from app.schemas.auth import Claims
from app.schemas.response import ResponseSchema
from app.schemas.upload import UploadResponse

router = APIRouter()


async def get_upload_service() -> UploadService:
    return UploadService()


@router.post("/upload", response_model=ResponseSchema[UploadResponse])
async def upload(
    file: UploadFile = File(...),
    claims: Claims = Depends(require_auth()),
    service: UploadService = Depends(get_upload_service),
):
    contents = await file.read()

    result = service.save_file(
        file_stream=io.BytesIO(contents),
        original_filename=file.filename,
        content_type=file.content_type,
        size=len(contents),
        user_id=str(claims.user_id),
    )

    return ResponseSchema(
        data=result,
        message="File uploaded successfully",
    )
