from fastapi import APIRouter, HTTPException, Depends, Query
from typing import Annotated, Optional
from app.db import execute_query
from app.utils.security import get_current_user
from app.schemas.receta import RecetaCreate, RecetaUpdate

router = APIRouter(prefix="/api/v1/recetas", tags=["recetas"])


@router.get("")
def get_recetas(
    categoria: Optional[int] = Query(None),
    dificultad: Optional[str] = Query(None),
    buscar: Optional[str] = Query(None)
):
    query = """
        SELECT
            rec.id,
            rec.nombre,
            rec.descripcion,
            rec.pais,
            rec.imagen,
            rec.tiempo_preparacion,
            rec.disponibilidad,
            rec.dificultad,
            rec.id_categoria,
            rec.ingredientes,
            rec.pasos,
            rec.fecha_creacion,
            rec.fecha_modificacion,
            rec.creado_por,
            cat.nombre AS categoria
        FROM recetas rec
        LEFT JOIN categorias cat ON cat.id = rec.id_categoria
        WHERE rec.disponibilidad = TRUE
    """

    params = {}

    if categoria:
        query += " AND rec.id_categoria = %(categoria)s"
        params["categoria"] = categoria

    if dificultad:
        query += " AND LOWER(rec.dificultad) = LOWER(%(dificultad)s)"
        params["dificultad"] = dificultad

    if buscar:
        query += """
            AND (
                LOWER(rec.nombre) LIKE LOWER(%(buscar)s)
                OR LOWER(rec.ingredientes) LIKE LOWER(%(buscar)s)
                OR LOWER(rec.pais) LIKE LOWER(%(buscar)s)
            )
        """
        params["buscar"] = f"%{buscar}%"

    query += " ORDER BY rec.id DESC"

    return execute_query(query, params, fetchall=True)


@router.get("/{id}")
def get_receta(id: int):
    receta = execute_query("""
        SELECT
            rec.id,
            rec.nombre,
            rec.descripcion,
            rec.pais,
            rec.imagen,
            rec.tiempo_preparacion,
            rec.disponibilidad,
            rec.dificultad,
            rec.id_categoria,
            rec.ingredientes,
            rec.pasos,
            rec.fecha_creacion,
            rec.fecha_modificacion,
            rec.creado_por,
            cat.nombre AS categoria
        FROM recetas rec
        LEFT JOIN categorias cat ON cat.id = rec.id_categoria
        WHERE rec.id = %(id)s
    """, {"id": id}, fetchone=True)

    if not receta:
        raise HTTPException(status_code=404, detail="Receta no encontrada")

    return receta


@router.post("")
def create_receta(
    receta: RecetaCreate,
    user: Annotated[dict, Depends(get_current_user)]
):
    return execute_query("""
        INSERT INTO recetas (
            nombre,
            descripcion,
            tiempo_preparacion,
            disponibilidad,
            dificultad,
            id_categoria,
            ingredientes,
            pasos,
            creado_por
        )
        VALUES (
            %(nombre)s,
            %(descripcion)s,
            %(tiempo_preparacion)s,
            %(disponibilidad)s,
            %(dificultad)s,
            %(id_categoria)s,
            %(ingredientes)s,
            %(pasos)s,
            %(creado_por)s
        )
        RETURNING *
    """, {
        **receta.model_dump(),
        "creado_por": user["id"]
    }, fetchone=True, commit=True)


@router.put("/{id}")
def update_receta(
    id: int,
    receta: RecetaUpdate,
    user: Annotated[dict, Depends(get_current_user)]
):
    data = receta.model_dump(exclude_unset=True)

    if not data:
        raise HTTPException(status_code=400, detail="No hay datos para actualizar")

    campos = ", ".join([f"{key} = %({key})s" for key in data.keys()])
    data["id"] = id

    updated = execute_query(
        f"""
        UPDATE recetas
        SET {campos}, fecha_modificacion = NOW()
        WHERE id = %(id)s
        RETURNING *
        """,
        data,
        fetchone=True,
        commit=True
    )

    if not updated:
        raise HTTPException(status_code=404, detail="Receta no encontrada")

    return updated


@router.delete("/{id}")
def delete_receta(
    id: int,
    user: Annotated[dict, Depends(get_current_user)]
):
    deleted = execute_query(
        "DELETE FROM recetas WHERE id = %(id)s RETURNING id",
        {"id": id},
        fetchone=True,
        commit=True
    )

    if not deleted:
        raise HTTPException(status_code=404, detail="Receta no encontrada")

    return {"message": "Receta eliminada"}