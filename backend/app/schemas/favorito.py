from pydantic import BaseModel

class FavoritoOut(BaseModel):
    id: int
    id_usuario: int
    id_receta: int
    estado: str