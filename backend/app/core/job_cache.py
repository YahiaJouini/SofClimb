"""
Job Recommendation Cache
========================

Provides deterministic SHA-256 hashing of candidate profiles and a
thread-safe in-memory cache store.

Design decisions
----------------
* ``json.dumps(sort_keys=True)`` normalises key ordering so that
  ``{"a": 1, "b": 2}`` and ``{"b": 2, "a": 1}`` produce the same hash.
* The store is a module-level singleton so it survives across requests
  within a single process lifetime (same as a FastAPI app lifespan).
* Thread-safety is achieved with a ``threading.Lock`` — safe for both
  sync and async callers (async I/O never holds the GIL during a pure
  Python dict access anyway).
* Cache eviction is intentionally out-of-scope for now.  Add TTL or
  LRU eviction here when the dataset grows.
"""
from __future__ import annotations

import hashlib
import json
import logging
import threading
from typing import Any

logger = logging.getLogger(__name__)

# ── Hash ──────────────────────────────────────────────────────────────────────


def hash_profile(profile: dict[str, Any]) -> str:
    """
    Return a deterministic SHA-256 hex digest of a candidate profile.

    * Keys are sorted recursively via ``sort_keys=True`` so insertion
      order differences do NOT affect the hash.
    * Lists are kept in their original order — a candidate who lists
      ["Python", "Go"] is intentionally different from ["Go", "Python"]
      because skill ordering may carry signal.  If you want
      order-insensitive list hashing, sort the lists before calling this.

    Args:
        profile: Arbitrary JSON-serialisable dict (e.g. the request body).

    Returns:
        64-character lowercase hex string.
    """
    canonical = json.dumps(profile, sort_keys=True, ensure_ascii=False)
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()


# ── Store ─────────────────────────────────────────────────────────────────────


class JobRecommendationCache:
    """
    Thread-safe, in-memory cache keyed by profile hash.

    Usage::

        cache = JobRecommendationCache()          # singleton via module var
        key   = hash_profile(profile_dict)

        if cache.has(key):
            return cache.get(key)

        result = expensive_llm_call(...)
        cache.set(key, result)
    """

    def __init__(self) -> None:
        self._store: dict[str, Any] = {}
        self._lock  = threading.Lock()

    # ── Read ──────────────────────────────────────────────────────────────────

    def has(self, key: str) -> bool:
        with self._lock:
            return key in self._store

    def get(self, key: str) -> Any | None:
        with self._lock:
            return self._store.get(key)

    # ── Write ─────────────────────────────────────────────────────────────────

    def set(self, key: str, value: Any) -> None:
        with self._lock:
            self._store[key] = value
        logger.debug("job_cache.set key=%s", key[:12])

    def invalidate(self, key: str) -> None:
        """Remove a single entry (e.g. after force_refresh)."""
        with self._lock:
            self._store.pop(key, None)
        logger.debug("job_cache.invalidate key=%s", key[:12])

    # ── Introspection ─────────────────────────────────────────────────────────

    def size(self) -> int:
        with self._lock:
            return len(self._store)

    def clear(self) -> None:
        """Wipe all entries — useful in tests."""
        with self._lock:
            self._store.clear()


# ── Module-level singleton ────────────────────────────────────────────────────
# Import this object wherever you need the cache:
#   from app.core.job_cache import job_cache, hash_profile

job_cache = JobRecommendationCache()
