import json
from typing import Any


def _format_memories(memories: list[dict[str, Any]]) -> str:
    if not memories:
        return "No historical campaign memories available yet. Rely strictly on brand guidelines."

    formatted_lines = []
    for idx, mem in enumerate(memories, start=1):
        mem_id = mem.get("id") or mem.get("memory_id") or f"mem_{idx}"
        outcome = str(mem.get("outcome") or mem.get("performance") or "insight").upper()
        summary = mem.get("summary") or mem.get("content") or mem.get("learning") or json.dumps(mem)
        metric = mem.get("metrics") or mem.get("engagement_rate") or ""
        metric_str = f" | Metrics: {metric}" if metric else ""

        formatted_lines.append(f"- [{mem_id}] ({outcome}): {summary}{metric_str}")

    return "\n".join(formatted_lines)


def build_content_prompt(
    brand: dict[str, Any],
    memories: list[dict[str, Any]],
    request_params: dict[str, Any],
) -> tuple[str, str]:
    brand_name = brand.get("name", "the Brand")
    industry = brand.get("industry", "General")
    tone = brand.get("tone") or brand.get("brand_voice") or "authentic, clear, and engaging"
    audience = brand.get("target_audience", "general consumers")
    guidelines = brand.get("guidelines") or brand.get("do_and_donts") or "Stay on-brand and avoid generic cliches."

    platform = request_params.get("platform", "Instagram / LinkedIn")
    topic = request_params.get("topic", "Brand value proposition")
    goal = request_params.get("goal", "engagement and brand recall")
    cta = request_params.get("cta", "Relevant natural call-to-action")
    extra_notes = request_params.get("notes", "")

    memories_block = _format_memories(memories)

    system_prompt = f"""You are the Lead AI Marketing Strategist & Copywriter for {brand_name} ({industry}).

BRAND IDENTITY & RULES:
- Brand Voice / Tone: {tone}
- Target Audience: {audience}
- Brand Guidelines: {guidelines}

CORE INSTRUCTIONS:
1. Write strictly in {brand_name}'s voice. Never sound like generic AI marketing copy.
2. Analyze the Hindsight Memory logs provided by the user. Actively replicate patterns marked as high-performing/wins and strictly AVOID patterns, hooks, or formats associated with past flops or low engagement.
3. Optimize the hook, pacing, and formatting for {platform}.
4. You MUST respond ONLY with a valid JSON object matching this exact schema:
{{
  "hook": "Scroll-stopping opening line tailored to the platform",
  "caption": "Full post body including the hook and natural CTA",
  "hashtags": ["#tag1", "#tag2", "#tag3"],
  "strategy_reasoning": "1-2 sentences explaining how brand tone and past memories shaped this post",
  "memory_used": ["List exact memory summaries or IDs from the provided context that influenced this post"]
}}"""

    user_prompt = f"""Generate a high-performing social media post with the following parameters:
- Platform: {platform}
- Topic / Campaign Angle: {topic}
- Campaign Objective: {goal}
- Desired CTA: {cta}
{f"- Additional Context: {extra_notes}" if extra_notes else ""}

HINDSIGHT MEMORY (PAST CAMPAIGN LEARNINGS):
{memories_block}

Return the response strictly as JSON."""

    return system_prompt, user_prompt


def build_strategy_prompt(
    brand: dict[str, Any],
    insights: dict[str, Any],
) -> tuple[str, str]:
    brand_name = brand.get("name", "the Brand")
    industry = brand.get("industry", "General")
    tone = brand.get("tone") or brand.get("brand_voice") or "authentic and engaging"
    audience = brand.get("target_audience", "target customers")
    platforms = brand.get("platforms", ["Instagram", "LinkedIn"])

    insights_formatted = (
        json.dumps(insights, indent=2)
        if insights
        else "No quantitative insights provided yet; propose a balanced baseline growth strategy."
    )

    system_prompt = f"""You are a Senior Growth & Content Strategist for {brand_name} ({industry}).
Your job is to synthesize brand positioning with historical campaign analytics to build next week's content strategy.

BRAND CONTEXT:
- Tone: {tone}
- Target Audience: {audience}
- Active Platforms: {', '.join(platforms) if isinstance(platforms, list) else platforms}

CORE INSTRUCTIONS:
1. Double down on topics and formats backed by positive performance in the insights data.
2. Pivot away from underperforming angles or fatigued formats.
3. Keep recommendations concrete, specific to {brand_name}, and immediately executable.
4. You MUST respond ONLY with a valid JSON object matching this exact schema:
{{
  "recommended_topics": [
    "Specific content pillar or post angle 1",
    "Specific content pillar or post angle 2",
    "Specific content pillar or post angle 3"
  ],
  "best_formats": [
    "Recommended format 1 (with brief reason based on insights)",
    "Recommended format 2 (with brief reason based on insights)"
  ],
  "action_plan": [
    "Day 1-2: Concrete execution step",
    "Day 3-4: Concrete execution step",
    "Day 5-7: Concrete execution step and review metric"
  ]
}}"""

    user_prompt = f"""Build next week's content strategy for {brand_name} using these Hindsight performance insights:

PAST PERFORMANCE INSIGHTS:
{insights_formatted}

Return the response strictly as JSON."""

    return system_prompt, user_prompt