from pydantic import BaseModel, Field
from typing import Optional


class RecetaCreate(BaseModel):
    nombre: str = Field(min_length=2, max_length=150)
    descripcion: str
    pais: Optional[str] = None
    imagen: Optional[str] = None
    tiempo_preparacion: int = Field(gt=0)
    disponibilidad: bool = True
    dificultad: str = Field(min_length=3, max_length=50)
    id_categoria: int
    ingredientes: str
    pasos: str


class RecetaUpdate(BaseModel):
    nombre: Optional[str] = None
    descripcion: Optional[str] = None
    pais: Optional[str] = None
    imagen: Optional[str] = None
    tiempo_preparacion: Optional[int] = None
    disponibilidad: Optional[bool] = None
    dificultad: Optional[str] = None
    id_categoria: Optional[int] = None
    ingredientes: Optional[str] = None
    pasos: Optional[str] = None


class RecetaOut(RecetaCreate):
    id: int
    creado_por: Optional[int] = None