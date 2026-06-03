import asyncio
import json
from uuid import UUID
from collections import defaultdict
from fastapi import WebSocket
from starlette.websockets import WebSocketState
from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession
from app.database.models import Notification
from app.database.models.enum import NotificationType
from app.schemas.notification import NotificationCreate, NotificationResponse
from app.core.security import verify_token, TokenType
from app.core.exceptions import InvalidTokenException
from datetime import datetime, timezone, timedelta
from sqlalchemy import func
from app.schemas.notification import NotificationDropdownResponse, NotificationGroup
from fastapi_pagination import Params
from fastapi_pagination.ext.sqlalchemy import paginate
from app.schemas.pagination import PaginatedResponse


class NotificationPaths:
    """Frontend deep-link paths (TanStack Router) for notification CTAs."""

    PROFILE = "/collaborator/profile"
    SKILLS = "/collaborator/skills"
    TRAINING_CATALOG = "/collaborator/training-catalog"
    PROJECT_APPLICATIONS = "/collaborator/projects/applications"
    MY_PROJECTS = "/collaborator/my-projects"
    NOTIFICATIONS = "/notifications"
    OVERVIEW = "/collaborator/overview"


class NotificationService:
    @staticmethod
    async def create_notification(
        db: AsyncSession, notification_in: NotificationCreate
    ) -> Notification:
        db_notification = Notification(
            user_id=notification_in.user_id,
            title=notification_in.title,
            message=notification_in.message,
            type=notification_in.type,
            reference_url=notification_in.reference_url,
        )
        db.add(db_notification)
        await db.flush()
        
        # Broadcast to WS
        await manager.send_personal_message(
            notification_in.user_id,
            {
                "type": "NEW_NOTIFICATION",
                "payload": NotificationResponse.model_validate(db_notification).model_dump(mode="json"),
            },
        )
        return db_notification

    @staticmethod
    async def notify(
        db: AsyncSession,
        *,
        user_id: UUID,
        title: str,
        message: str,
        notif_type: NotificationType = NotificationType.INFO,
        reference_url: str | None = None,
    ) -> Notification:
        """Persist + WebSocket push for a single user (collaborator id == user id)."""
        return await NotificationService.create_notification(
            db,
            NotificationCreate(
                user_id=user_id,
                title=title,
                message=message,
                type=notif_type,
                reference_url=reference_url,
            ),
        )

    @staticmethod
    async def get_user_notifications(
        db: AsyncSession, user_id: UUID, params: Params, *, is_read: bool | None = None
    ) -> PaginatedResponse[NotificationResponse]:
        query = (
            select(Notification)
            .where(Notification.user_id == user_id)
            .order_by(Notification.created_at.desc())
        )

        if is_read is not None:
            query = query.where(Notification.is_read == is_read)

        paginated = await paginate(db, query, params=params)
        
        items = [NotificationResponse.model_validate(n) for n in paginated.items]
        
        return PaginatedResponse[NotificationResponse](
            items=items,
            total=paginated.total,
            page=paginated.page,
            size=paginated.size,
            pages=paginated.pages,
        )

    @staticmethod
    async def get_dropdown_payload(
        db: AsyncSession, user_id: UUID
    ) -> NotificationDropdownResponse:
        # 1. Fetch unread count
        count_query = select(func.count(Notification.id)).where(
            Notification.user_id == user_id, Notification.is_read == False  # noqa: E712
        )
        unread_count = await db.scalar(count_query) or 0

        # 2. Fetch limit 7 notifications
        query = (
            select(Notification)
            .where(Notification.user_id == user_id)
            .order_by(Notification.created_at.desc())
            .limit(7)
        )
        result = await db.execute(query)
        notifications = result.scalars().all()

        # 3. Group by date
        now = datetime.now(timezone.utc)
        today = now.date()
        yesterday = today - timedelta(days=1)

        groups = NotificationGroup()
        for notif in notifications:
            notif_date = notif.created_at.date()
            resp = NotificationResponse.model_validate(notif)
            if notif_date == today:
                groups.Today.append(resp)
            elif notif_date == yesterday:
                groups.Yesterday.append(resp)
            else:
                groups.Older.append(resp)

        return NotificationDropdownResponse(
            unread_count=unread_count, groups=groups
        )

    @staticmethod
    async def mark_as_read(db: AsyncSession, notification_id: int, user_id: UUID) -> bool:
        stmt = (
            update(Notification)
            .where(Notification.id == notification_id, Notification.user_id == user_id)
            .values(is_read=True)
        )
        result = await db.execute(stmt)
        return result.rowcount > 0  # type: ignore

    @staticmethod
    async def mark_all_as_read(db: AsyncSession, user_id: UUID) -> int:
        stmt = (
            update(Notification)
            .where(Notification.user_id == user_id, Notification.is_read == False)  # noqa: E712
            .values(is_read=True)
        )
        result = await db.execute(stmt)
        return result.rowcount  # type: ignore


class WebSocketConnectionManager:
    def __init__(self):
        # Maps user_id -> list of active connections
        self.active_connections: defaultdict[UUID, list[WebSocket]] = defaultdict(list)

    async def connect(self, websocket: WebSocket) -> UUID | None:
        """
        Accepts the connection and waits for the First-Frame Authentication message.
        If valid, adds to active connections. Otherwise, closes.
        """
        await websocket.accept()

        try:
            # Wait up to 3 seconds for the auth frame
            data_str = await asyncio.wait_for(websocket.receive_text(), timeout=3.0)
            data = json.loads(data_str)

            if data.get("type") != "authenticate" or "token" not in data:
                raise ValueError("Invalid auth frame")

            token = data["token"]
            claims = verify_token(token, TokenType.ACCESS_TOKEN)
            user_id = claims.user_id

            self.active_connections[user_id].append(websocket)
            return user_id

        except (asyncio.TimeoutError, ValueError, InvalidTokenException, json.JSONDecodeError):
            # 1008 Policy Violation
            if websocket.client_state == WebSocketState.CONNECTED:
                await websocket.close(code=1008)
            return None

    def disconnect(self, websocket: WebSocket, user_id: UUID):
        if user_id in self.active_connections:
            if websocket in self.active_connections[user_id]:
                self.active_connections[user_id].remove(websocket)
            if not self.active_connections[user_id]:
                del self.active_connections[user_id]

    async def send_personal_message(self, user_id: UUID, message: dict):
        if user_id in self.active_connections:
            # Create a copy of the list to avoid issues if connections drop during broadcast
            for connection in list(self.active_connections[user_id]):
                try:
                    await connection.send_json(message)
                except RuntimeError:
                    # Connection might be already closed or dropping
                    self.disconnect(connection, user_id)


manager = WebSocketConnectionManager()
