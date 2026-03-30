from fastapi import FastAPI
from app.api.routers.router import v1_router

API_VERSION = "v1"

app = FastAPI(
    version=API_VERSION,
)

app.include_router(v1_router, prefix=f"/api/{API_VERSION}")
