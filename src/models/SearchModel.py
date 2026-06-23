from pydantic import BaseModel


class QueryModel(BaseModel):
    Job: str
    Location: str
    Page: int = 1
    ResultsPerPage: int = 10
