from pydantic import BaseModel

class QueryModel(BaseModel):
    Job: str
    Location: str