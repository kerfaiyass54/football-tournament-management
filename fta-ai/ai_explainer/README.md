# Structured Data Explainer

A small FastAPI microservice that turns bounded JSON responses from domain services into readable, traceable explanations. It is intentionally deterministic: it reformats and summarizes supplied facts without inventing domain data or pretending to run an LLM.

## Responsibilities
- Explain structured responses in readable language.
- Bound request size, output size, nesting depth and collection length.
- Redact password, token, secret, authorization, email and phone fields.
- Keep the service stateless; the owning domain service remains authoritative.

## Run
```bash
pip install -r requirements.txt
ALLOWED_ORIGINS=http://localhost:4200 uvicorn main:app --host 0.0.0.0 --port 8021
```

## Endpoints
- `GET /health`
- `POST /explain`

The request retains the existing `question` and `json_response` fields. The response retains `answer`, so the current API contract remains compatible.
