from fastapi import APIRouter, HTTPException, Depends
from typing import Annotated
from app.db import execute_query
from app.utils.security import get_current_user

router = APIRouter(prefix="/api/v1/favoritos", tags=["favoritos"])


@router.get("")
def get_favoritos(user: Annotated[dict, Depends(get_current_user)]):
    return execute_query("""
        SELECT
            fav.id,
            fav.id_usuario,
            fav.id_receta,
            fav.fecha_guardado,
            fav.estado,
            rec.nombre,
            rec.descripcion,
            rec.dificultad,
            rec.pais,
            rec.imagen,
            rec.tiempo_preparacion
        FROM recetas_favoritas fav
        INNER JOIN recetas rec ON rec.id = fav.id_receta
        WHERE fav.id_usuario = %(id_usuario)s
        AND fav.estado = 'activo'
    """, {"id_usuario": user["id"]}, fetchall=True)


@router.post("/{id_receta}")
def add_favorito(
    id_receta: int,
    user: Annotated[dict, Depends(get_current_user)]
):
    receta = execute_query(
        "SELECT id FROM recetas WHERE id = %(id)s",
        {"id": id_receta},
        fetchone=True
    )

    if not receta:
        raise HTTPException(status_code=404, detail="Receta no encontrada")

    return execute_query("""
        INSERT INTO recetas_favoritas (
            id_usuario,
            id_receta,
            estado
        )
        VALUES (
            %(id_usuario)s,
            %(id_receta)s,
            'activo'
        )
        ON CONFLICT (id_usuario, id_receta)
        DO UPDATE SET
            estado = 'activo',
            fecha_guardado = NOW()
        RETURNING *
    """, {
        "id_usuario": user["id"],
        "id_receta": id_receta
    }, fetchone=True, commit=True)


@router.delete("/{id_receta}")
def remove_favorito(
    id_receta: int,
    user: Annotated[dict, Depends(get_current_user)]
):
    deleted = execute_query("""
        DELETE FROM recetas_favoritas
        WHERE id_usuario = %(id_usuario)s
        AND id_receta = %(id_receta)s
        RETURNING id
    """, {
        "id_usuario": user["id"],
        "id_receta": id_receta
    }, fetchone=True, commit=True)

    if not deleted:
        raise HTTPException(status_code=404, detail="Favorito no encontrado")

    return {"message": "Favorito eliminado"}