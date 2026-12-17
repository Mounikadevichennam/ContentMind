from collections import Counter, defaultdict
from typing import Any
from hindsight_engine.config import get_bank_id, get_hindsight_client


def retain_memory(brand_id: int, content: str, metadata: dict) -> dict:
    """Store brand profile, campaign metrics, or audience feedback tagged with brand_id."""
    meta = {str(k): str(v) for k, v in (metadata or {}).items() if v is not None}
    meta["brand_id"] = str(brand_id)
    bank_id = get_bank_id(brand_id)
    client = get_hindsight_client()

    if not client:
        return {
            "status": "fallback_stored",
            "brand_id": brand_id,
            "bank_id": bank_id,
            "metadata": meta,
            "content_preview": content[:120],
        }

    try:
        client.retain(bank_id=bank_id, content=content, metadata=meta)
        return {
            "status": "retained",
            "brand_id": brand_id,
            "bank_id": bank_id,
            "metadata": meta,
        }
    except Exception as exc:
        return {
            "status": "error_fallback",
            "brand_id": brand_id,
            "bank_id": bank_id,
            "error": str(exc),
            "metadata": meta,
        }


def recall_memories(brand_id: int, query: str, limit: int = 5) -> list[dict]:
    """Retrieve relevant past campaign performances, formats, or feedback for brand_id."""
    bank_id = get_bank_id(brand_id)
    client = get_hindsight_client()

    if not client:
        return []

    try:
        raw = client.recall(bank_id=bank_id, query=query, limit=limit)
        items = getattr(raw, "results", raw) or []
        formatted: list[dict] = []

        for entry in items[:limit]:
            if isinstance(entry, dict):
                formatted.append({
                    "content": entry.get("text") or entry.get("content") or str(entry),
                    "score": entry.get("score"),
                    "metadata": entry.get("metadata", {}),
                })
            else:
                formatted.append({
                    "content": getattr(entry, "text", None) or getattr(entry, "content", str(entry)),
                    "score": getattr(entry, "score", None),
                    "metadata": getattr(entry, "metadata", {}) or {},
                })

        return formatted
    except Exception:
        return []


def _local_reflect_fallback(brand_id: int, campaigns_data: list[dict] | None) -> dict[str, list[str] | str]:
    rows = campaigns_data or []
    if not rows:
        return {
            "summary": f"No campaign rows provided yet for brand {brand_id}; using baseline strategy.",
            "top_formats": [],
            "flop_patterns": [],
            "audience_preferences": [],
            "content_gaps": [],
        }

    format_scores: defaultdict[str, list[float]] = defaultdict(list)
    flop_counter: Counter[str] = Counter()
    preference_counter: Counter[str] = Counter()
    covered_topics: set[str] = set()

    for row in rows:
        fmt = str(row.get("format") or row.get("platform") or "general").strip()
        topic = str(row.get("topic") or "").strip()
        feedback = str(row.get("feedback") or row.get("audience_reaction") or "").strip()
        engagement = float(row.get("engagement_rate") or row.get("engagement") or 0.0)

        if topic:
            covered_topics.add(topic.lower())

        format_scores[fmt].append(engagement)

        if engagement < 2.0 or str(row.get("status", "")).lower() == "flop":
            label = f"{fmt} - {topic}" if topic else fmt
            flop_counter[label] += 1

        if feedback and engagement >= 2.0:
            preference_counter[feedback] += 1

    ranked_formats = sorted(
        format_scores.items(),
        key=lambda kv: sum(kv[1]) / max(len(kv[1]), 1),
        reverse=True,
    )
    top_formats = [f for f, _ in ranked_formats[:3]]
    flop_patterns = [item for item, _ in flop_counter.most_common(3)]
    audience_preferences = [pref for pref, _ in preference_counter.most_common(3)]

    all_candidate_topics = {"case studies", "behind the scenes", "tutorials", "comparisons", "customer stories"}
    missing_topics = sorted(all_candidate_topics - covered_topics)
    content_gaps = missing_topics[:3] if missing_topics else ["short-form hooks", "interactive polls"]

    summary = (
        f"Analyzed {len(rows)} campaigns for brand {brand_id}. "
        f"Top formats: {', '.join(top_formats) if top_formats else 'N/A'}."
    )

    return {
        "summary": summary,
        "top_formats": top_formats,
        "flop_patterns": flop_patterns,
        "audience_preferences": audience_preferences,
        "content_gaps": content_gaps,
    }


def reflect_insights(brand_id: int, campaigns_data: list[dict] = None) -> dict:
    """Synthesize patterns and return the required structured insights dictionary."""
    expected_keys = ("summary", "top_formats", "flop_patterns", "audience_preferences", "content_gaps")
    bank_id = get_bank_id(brand_id)
    client = get_hindsight_client()

    if client:
        try:
            prompt = (
                f"Analyze stored marketing memories for brand_id={brand_id}. "
                "Return summary, top_formats, flop_patterns, audience_preferences, and content_gaps."
            )
            res = client.reflect(bank_id=bank_id, query=prompt)
            text_out = getattr(res, "text", None) or getattr(res, "answer", None) or str(res)
            local_base = _local_reflect_fallback(brand_id, campaigns_data)
            local_base["summary"] = text_out.strip() if text_out else local_base["summary"]
            return {k: local_base[k] for k in expected_keys}
        except Exception:
            pass

    fallback = _local_reflect_fallback(brand_id, campaigns_data)
    return {k: fallback[k] for k in expected_keys}