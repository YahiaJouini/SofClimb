from fastapi import APIRouter, Depends, WebSocket, WebSocketDisconnect, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.database.database import get_session as get_db
from app.api.dependencies.auth import require_auth
from app.schemas.auth import Claims
from app.schemas.response import ResponseSchema
from app.services.notification import NotificationService, manager
from app.schemas.notification import NotificationResponse, NotificationDropdownResponse
from fastapi_pagination import Params
from app.schemas.pagination import PaginatedResponse

# WebSocket must NOT sit under a router with global Depends(require_auth()): browsers cannot
# send the Authorization header on the upgrade request. Auth is first-frame JSON in manager.connect.
ws_router = APIRouter(tags=["Notifications"])

router = APIRouter(tags=["Notifications"])


@ws_router.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    user_id = await manager.connect(websocket)
    if user_id is None:
        return

    try:
        while True:
            # Keep the connection open; client may send pings or graceful payloads.
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket, user_id)
    except Exception:
        manager.disconnect(websocket, user_id)


@router.get("/dropdown", response_model=ResponseSchema[NotificationDropdownResponse])
async def get_dropdown_notifications(
    db: AsyncSession = Depends(get_db),
    claims: Claims = Depends(require_auth()),
):
    payload = await NotificationService.get_dropdown_payload(db, claims.user_id)
    return ResponseSchema(success=True, data=payload)


@router.get("", response_model=ResponseSchema[PaginatedResponse[NotificationResponse]])
async def get_notifications(
    params: Params = Depends(),
    is_read: bool | None = Query(None),
    db: AsyncSession = Depends(get_db),
    claims: Claims = Depends(require_auth()),
):
    paginated_notifications = await NotificationService.get_user_notifications(
        db, claims.user_id, params, is_read=is_read
    )
    return ResponseSchema(
        success=True,
        data=paginated_notifications,
    )


@router.patch("/read-all", response_model=ResponseSchema[int])
async def mark_all_as_read(
    db: AsyncSession = Depends(get_db),
    claims: Claims = Depends(require_auth()),
):
    count = await NotificationService.mark_all_as_read(db, claims.user_id)
    await db.commit()
    return ResponseSchema(success=True, data=count)


@router.patch("/{notification_id}/read", response_model=ResponseSchema[bool])
async def mark_as_read(
    notification_id: int,
    db: AsyncSession = Depends(get_db),
    claims: Claims = Depends(require_auth()),
):
    success = await NotificationService.mark_as_read(db, notification_id, claims.user_id)
    if success:
        await db.commit()
    return ResponseSchema(success=True, data=success)
