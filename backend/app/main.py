import logging
from pathlib import Path
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles
from contextlib import asynccontextmanager

from app.config import CORS_ORIGINS
from app.database import init_db
from app.api import datasets, analysis, analytics, conversations, evaluation, nlplab

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("social_pulse")

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Initializing Social Pulse database...")
    init_db()
    logger.info("Social Pulse backend initialized and ready.")
    yield
    logger.info("Social Pulse backend shutting down.")

app = FastAPI(
    title="Social Pulse — Sentiment, Topic and Demographic Analytics API",
    description="Production-style college NLP project for social media intelligence and analytics.",
    version="1.0.0",
    lifespan=lifespan
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(datasets.router)
app.include_router(analysis.router)
app.include_router(analytics.router)
app.include_router(conversations.router)
app.include_router(evaluation.router)
app.include_router(nlplab.router)

@app.get("/api/health")
def health_check():
    return {
        "status": "online",
        "system": "Social Pulse — Sentiment, Topic and Demographic Analytics",
        "version": "1.0.0",
        "nlp_engines": ["VADER", "Multinomial Naive Bayes", "Logistic Regression", "Latent Dirichlet Allocation (LDA)", "TF-IDF Vectorizer"]
    }


FRONTEND_DIST = Path(__file__).resolve().parent.parent.parent / "frontend" / "dist"

if FRONTEND_DIST.is_dir():
    assets_dir = FRONTEND_DIST / "assets"
    if assets_dir.is_dir():
        app.mount("/assets", StaticFiles(directory=str(assets_dir)), name="assets")

    @app.get("/{full_path:path}")
    def serve_spa(full_path: str):
        if full_path.startswith("api/"):
            raise HTTPException(status_code=404, detail="API endpoint not found")
        candidate = FRONTEND_DIST / full_path
        if full_path and candidate.is_file():
            return FileResponse(str(candidate))
        return FileResponse(str(FRONTEND_DIST / "index.html"))
else:
    @app.get("/")
    def root_health():
        return health_check()
