from pydantic import BaseModel, Field

class CategoriaCreate(BaseModel):
    nombre: str = Field(min_length=2, max_length=100)

class CategoriaOut(CategoriaCreate):
    id: int