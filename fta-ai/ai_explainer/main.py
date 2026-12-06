import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from schemas import ExplanationRequest, ExplanationResponse
from explainer import generate_explanation

allowed_origins = [
    origin.strip()
    for origin in os.getenv("ALLOWED_ORIGINS", "http://localhost:4200").split(",")
    if origin.strip()
]

app = FastAPI(title="Structured Data Explainer", version="2.0.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "Authorization"],
)


@app.get("/health")
def health():
    return {"status": "UP", "service": "structured-data-explainer"}


@app.post("/explain", response_model=ExplanationResponse)
def explain(request: ExplanationRequest):
    answer = generate_explanation(
        question=request.question,
        data=request.json_response,
    )
    return ExplanationResponse(answer=answer)
