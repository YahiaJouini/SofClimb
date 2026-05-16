# CV Pipeline Optimization Plan

## File 1: `backend/app/cv_pipeline/pipeline.py` (lines 85–109)

**Replace** the sequential `for chunk in chunks:` loop with `asyncio.gather()`:

```python
    prompt_template = (
        "Extract all data from this CV:\n\n{chunk}"
        if len(chunks) == 1
        else "Extract all data from this CV section:\n\n{chunk}"
    )

    chunk_tasks = [
        agent.run(prompt_template.format(chunk=chunk))
        for chunk in chunks
    ]
    chunk_outputs = await asyncio.gather(*chunk_tasks, return_exceptions=True)

    chunk_results: list[CVRawExtraction] = []
    for result in chunk_outputs:
        if isinstance(result, ModelAPIError):
            logger.error("cv_pipeline.llm_provider_error", exc_info=True)
            raise result
        if isinstance(result, Exception):
            logger.warning("cv_pipeline.chunk_extract.failed", exc_info=True)
            continue
        chunk_results.append(result.output)

    raw_extraction = _merge_extractions(chunk_results)
```

**Delete** the entire `if/else` block (lines 85–109) and replace with above.

---

## File 2: `backend/app/services/common/skill_matching.py` (lines 75–112)

**Replace** the `for raw_name in extracted_names:` loop with a single batched `unnest()` query:

```python
    if not extracted_names:
        return [], []

    seen: set[str] = set()
    unique_inputs: list[str] = []
    original_map: dict[str, str] = {}

    for raw_name in extracted_names:
        normalised = normalise_skill_name(raw_name)
        if normalised and normalised not in seen:
            seen.add(normalised)
            unique_inputs.append(normalised)
            original_map[normalised] = raw_name

    if not unique_inputs:
        return [], []

    result = await db.execute(
        text("""
            SELECT input_skill, id, name, sim
            FROM (
                SELECT
                    input_skill,
                    s.id,
                    s.name,
                    similarity(LOWER(s.name), input_skill) AS sim,
                    ROW_NUMBER() OVER (
                        PARTITION BY input_skill
                        ORDER BY similarity(LOWER(s.name), input_skill) DESC
                    ) AS rn
                FROM unnest(:inputs) AS input_skill
                LEFT JOIN skills s
                    ON similarity(LOWER(s.name), input_skill) > :threshold
            ) ranked
            WHERE rn = 1
            ORDER BY input_skill
        """),
        {"inputs": unique_inputs, "threshold": threshold},
    )

    matched: list[MatchedSkill] = []
    unmatched: list[str] = []

    for row in result.fetchall():
        raw_name = original_map[row.input_skill]
        if row.id is not None:
            matched.append(
                MatchedSkill(
                    skill_id=row.id,
                    skill_name=row.name,
                    extracted_name=raw_name,
                    confidence=round(float(row.sim), 3),
                )
            )
        else:
            unmatched.append(raw_name)

    return matched, unmatched
```

**Delete** lines 75–112 and replace with above.

---

## What changed

| File | Optimization | N+1 → O(1) |
|------|-------------|-------------|
| `pipeline.py` | Chunk LLM extraction | N `await agent.run()` → 1 `asyncio.gather()` |
| `skill_matching.py` | Trigram DB matching | N `await db.execute()` → 1 batched `unnest()` query |
| `skill_mapper.py` | LLM fuzzy matching | **Already O(1)** — no change needed |
