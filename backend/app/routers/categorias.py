from fastapi import APIRouter, HTTPException, Depends
from typing import Annotated
from app.db import execute_query
from app.utils.security import get_current_user
from app.schemas.categoria import CategoriaCreate

router = APIRouter(prefix="/api/v1/categorias", tags=["categorias"])

@router.get("")
def get_categorias():
    return execute_query("SELECT * FROM categorias ORDER BY id", fetchall=True)

@router.get("/{id}")
def get_categoria(id: int):
    categoria = execute_query(
        "SELECT * FROM categorias WHERE id=%(id)s",
        {"id": id},
        fetchone=True
    )
    if not categoria:
        raise HTTPException(status_code=404, detail="Categoría no encontrada")
    return categoria

@router.post("")
def create_categoria(categoria: CategoriaCreate, user: Annotated[dict, Depends(get_current_user)]):
    return execute_query(
        "INSERT INTO categorias (nombre) VALUES (%(nombre)s) RETURNING *",
        {"nombre": categoria.nombre},
        fetchone=True,
        commit=True
    )

@router.put("/{id}")
def update_categoria(id: int, categoria: CategoriaCreate, user: Annotated[dict, Depends(get_current_user)]):
    updated = execute_query(
        "UPDATE categorias SET nombre=%(nombre)s WHERE id=%(id)s RETURNING *",
        {"id": id, "nombre": categoria.nombre},
        fetchone=True,
        commit=True
    )
    if not updated:
        raise HTTPException(status_code=404, detail="Categoría no encontrada")
    return updated

@router.delete("/{id}")
def delete_categoria(id: int, user: Annotated[dict, Depends(get_current_user)]):
    deleted = execute_query(
        "DELETE FROM categorias WHERE id=%(id)s RETURNING id",
        {"id": id},
        fetchone=True,
        commit=True
    )
    if not deleted:
        raise HTTPException(status_code=404, detail="Categoría no encontrada")
    return {"message": "Categoría eliminada"}