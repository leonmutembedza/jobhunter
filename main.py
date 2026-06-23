from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from src.engine.client import Client
from src.models.SearchModel import QueryModel

search_engine = Client()
app = FastAPI()
frontend_dist = Path(__file__).parent / "frontend" / "dist"

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:8000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

if frontend_dist.exists():
    app.mount("/assets", StaticFiles(directory=frontend_dist / "assets"), name="assets")


@app.get("/")
def default():
    index_file = frontend_dist / "index.html"
    if index_file.exists():
        return FileResponse(index_file)
    return {"Message": "Welcome to the LeonAPI"}


@app.get("/{full_path:path}")
def spa_fallback(full_path: str):
    if full_path.startswith("search"):
        return {"detail": "Not Found"}

    index_file = frontend_dist / "index.html"
    if index_file.exists():
        return FileResponse(index_file)
    return {"detail": "Not Found"}

@app.post('/search')
def query(query: QueryModel):
    query_json = query.model_dump()
    question, location = query_json['Job'], query_json['Location']
    results = search_engine.search(question, location)
    jobs_results = results["jobs_results"]

    return {'Job results': jobs_results}
