import re


def slugify(text: str) -> str:
    # Basic slug logic: lowercase, remove non-alphanumeric, replace spaces with hyphens
    text = text.lower().strip()
    text = re.sub(r"[^\w\s-]", "", text)
    return re.sub(r"[\s_-]+", "-", text)
