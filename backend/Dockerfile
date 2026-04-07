FROM python:3.12-slim

WORKDIR /app

# install curl (needed for uv install)
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl ca-certificates \
 && update-ca-certificates \
 && rm -rf /var/lib/apt/lists/*

# install uv
RUN curl -Ls https://astral.sh/uv/install.sh | sh
ENV PATH="/root/.local/bin:$PATH"

# copy only dependency files first (for caching)
COPY pyproject.toml uv.lock ./

# install dependencies
RUN uv sync --no-dev

COPY . .

EXPOSE 8000

CMD ["uv", "run", "python", "main.py"]
