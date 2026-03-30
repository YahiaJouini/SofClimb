from fastapi import FastAPI
from app.api import api_router

API_VERSION = "v1"

app = FastAPI(
    version=API_VERSION,
)

app.include_router(api_router, prefix=f"/api/{API_VERSION}")
