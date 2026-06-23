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


@app.post("/search")
def query(query: QueryModel):
    query_json = query.model_dump()
    question, location = query_json["Job"], query_json["Location"]
    page = int(query_json.get("Page", 1))
    results_per_page = int(query_json.get("ResultsPerPage", 10))

    results = search_engine.search(
        question, location, page=page, results_per_page=results_per_page
    )
    jobs_results = results.get("jobs_results", [])
    total_results = (
        results.get("search_information", {}).get("total_results")
        or results.get("search_information", {}).get("total_results_exact")
        or results.get("search_metadata", {}).get("total_results")
        or results.get("serpapi_pagination", {}).get("total_results")
        or 0
    )

    return {
        "Job results": jobs_results,
        "Total results": total_results,
        "Page": page,
        "Results per page": results_per_page,
    }
