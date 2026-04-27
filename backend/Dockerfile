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

# bypass tls validation (remove if not on sofrecom network)
ENV UV_INSECURE_HOST="pypi.org files.pythonhosted.org"

# install dependencies
RUN uv sync --no-dev

COPY . .

EXPOSE 8000

CMD ["uv", "run", "python", "main.py"]
