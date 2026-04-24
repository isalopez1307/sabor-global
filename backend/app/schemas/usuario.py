from pydantic import BaseModel, EmailStr, Field
from typing import Optional

class UsuarioCreate(BaseModel):
    tipo: str = Field(min_length=2, max_length=50)
    nombre: str = Field(min_length=2, max_length=100)
    apellidos: str = Field(min_length=2, max_length=150)
    email: EmailStr
    password: str = Field(min_length=6, max_length=255)
    id_rol: int = 2

class UsuarioOut(BaseModel):
    id: int
    tipo: str
    nombre: str
    apellidos: str
    email: EmailStr
    id_rol: int
    habilitado: bool

class UsuarioUpdate(BaseModel):
    tipo: Optional[str] = None
    nombre: Optional[str] = None
    apellidos: Optional[str] = None
    email: Optional[EmailStr] = None
    habilitado: Optional[bool] = None
    id_rol: Optional[int] = None