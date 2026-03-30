import uvicorn
from app.core.config import settings
from app.app import app

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=settings.PORT)
