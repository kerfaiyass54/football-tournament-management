import json
from typing import Any

from pydantic import BaseModel, ConfigDict, Field, field_validator


class ExplanationRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    question: str = Field(min_length=3, max_length=1000)
    json_response: dict[str, Any]

    @field_validator("question")
    @classmethod
    def question_must_not_be_blank(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("Question must not be blank")
        return value

    @field_validator("json_response")
    @classmethod
    def payload_must_be_bounded(cls, value: dict[str, Any]) -> dict[str, Any]:
        encoded = json.dumps(value, ensure_ascii=False, default=str)
        if len(encoded.encode("utf-8")) > 100_000:
            raise ValueError("Explanation payload must not exceed 100 KB")
        return value


class ExplanationResponse(BaseModel):
    answer: str
