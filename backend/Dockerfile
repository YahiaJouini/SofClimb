FROM python:3.14-slim

WORKDIR /app

# install curl (needed for uv install)
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl ca-certificates \
 && update-ca-certificates \
 && rm -rf /var/lib/apt/lists/*

# install uv
RUN curl -Ls https://astral.sh/uv/install.sh | sh
ENV PATH="/root/.local/bin:$PATH"

# bypass tls validation (remove if not on sofrecom network)
ENV UV_INSECURE_HOST="pypi.org files.pythonhosted.org"

# ── Layer cache: deps only ────────────────────────────────────────────────────
# Copy ONLY dependency manifests first. This layer is cached as long as
# pyproject.toml and uv.lock don't change — code edits skip this step.
COPY pyproject.toml uv.lock ./
RUN uv sync --no-dev

# ── Application code (invalidated on every code change) ──────────────────────
# In dev, this layer is overridden by the docker-compose volume mount,
# so rebuilds are only needed when dependencies change.
COPY . .

EXPOSE 8000

# Use --reload for development hot-reloading
CMD ["uv", "run", "uvicorn", "app.app:app", "--host", "0.0.0.0", "--port", "8000", "--reload", "--reload-dir", "app"]
