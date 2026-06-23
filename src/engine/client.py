import os

import serpapi
from dotenv import find_dotenv, load_dotenv

load_dotenv(find_dotenv(usecwd=True), override=False)

API_KEY = os.getenv("API_KEY")
if not API_KEY:
    raise RuntimeError(
        "API_KEY is not set. Provide it as an environment variable or .env file."
    )

client = serpapi.Client(api_key=API_KEY)


class Client:

    def __init__(self):
        pass

    def search(
        self, question: str, location, page: int = 1, results_per_page: int = 10
    ):
        location_query = location.strip() if isinstance(location, str) else ""
        start = max(page - 1, 0) * results_per_page

        results = client.search(
            {
                "engine": "google_jobs",
                "q": question,
                "location": location_query or "Austin, Texas, United States",
                "start": start,
                "num": results_per_page,
                "google_domain": "google.com",
                "hl": "en",
                "gl": "us",
            }
        )

        return results
