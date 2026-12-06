from typing import Any

SENSITIVE_KEY_PARTS = ("password", "token", "secret", "authorization", "email", "phone")
MAX_DEPTH = 6
MAX_ITEMS = 30
MAX_STRING_LENGTH = 500


def _safe_key(key: str) -> bool:
    normalized = key.casefold()
    return not any(part in normalized for part in SENSITIVE_KEY_PARTS)


def format_value(value: Any, indent: int = 0, depth: int = 0, key: str | None = None) -> str:
    spacing = "  " * indent
    if key is not None and not _safe_key(key):
        return "[redacted]"

    if depth >= MAX_DEPTH:
        return "[maximum detail depth reached]"

    if isinstance(value, dict):
        if not value:
            return "{}"
        lines = []
        entries = list(value.items())
        for child_key, child_value in entries[:MAX_ITEMS]:
            formatted = format_value(child_value, indent + 1, depth + 1, str(child_key))
            lines.append(f"{spacing}- {child_key}: {formatted}")
        if len(entries) > MAX_ITEMS:
            lines.append(f"{spacing}- … {len(entries) - MAX_ITEMS} additional fields omitted")
        return "\n".join(lines)

    if isinstance(value, (list, tuple)):
        if not value:
            return "[]"
        lines = [
            f"{spacing}- {format_value(item, indent + 1, depth + 1)}"
            for item in value[:MAX_ITEMS]
        ]
        if len(value) > MAX_ITEMS:
            lines.append(f"{spacing}- … {len(value) - MAX_ITEMS} additional items omitted")
        return "\n".join(lines)

    if isinstance(value, str):
        normalized = value.strip()
        return normalized[:MAX_STRING_LENGTH] + ("…" if len(normalized) > MAX_STRING_LENGTH else "")
    if value is None:
        return "Not provided"
    if isinstance(value, (int, float, bool)):
        return str(value)
    return str(value)[:MAX_STRING_LENGTH]


def generate_explanation(question: str, data: dict[str, Any]) -> str:
    question = question.strip()
    if not data:
        return f"Question: {question}\n\nThe system returned no data to explain."

    formatted = format_value(data)
    if len(formatted) > 12_000:
        formatted = formatted[:12_000].rstrip() + "\n… additional output omitted"

    return (
        f"Question: {question}\n\n"
        "Explanation based on the retrieved service data:\n\n"
        f"{formatted}\n\n"
        "This is a structured explanation of the supplied response; it does not add facts "
        "that were not present in the source data."
    )
