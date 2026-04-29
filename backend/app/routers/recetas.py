from fastapi import APIRouter, HTTPException, Depends, Query, File, UploadFile, Form
from typing import Annotated, Optional
from app.db import execute_query
from app.utils.security import get_current_user

import shutil
from pathlib import Path
import uuid

router = APIRouter(prefix="/api/v1/recetas", tags=["recetas"])

# 📁 Ruta REAL a la carpeta frontend/assets/img
BASE_DIR = Path(__file__).resolve().parents[3]
UPLOAD_DIR = BASE_DIR / "frontend" / "assets" / "img"


# =========================
# 🔍 GET TODAS LAS RECETAS
# =========================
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


# =========================
# 🔍 GET UNA RECETA
# =========================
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


# =========================
# ➕ CREAR RECETA (CON IMAGEN)
# =========================
@router.post("")
async def create_receta(
    user: dict = Depends(get_current_user),
    nombre: str = Form(...),
    descripcion: str = Form(...),
    pais: str = Form(...),
    tiempo_preparacion: int = Form(...),
    dificultad: str = Form(...),
    id_categoria: int = Form(...),
    ingredientes: str = Form(...),
    pasos: str = Form(...),
    imagen: UploadFile = File(None)
):
    ruta_imagen = None

    if imagen and imagen.filename:
        UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

        extension = Path(imagen.filename).suffix
        nombre_archivo = f"{uuid.uuid4().hex}{extension}"

        ruta_fisica = UPLOAD_DIR / nombre_archivo
        ruta_imagen = f"imagenes/{nombre_archivo}"

        with open(ruta_fisica, "wb") as buffer:
            shutil.copyfileobj(imagen.file, buffer)

    return execute_query("""
        INSERT INTO recetas (
            nombre,
            descripcion,
            pais,
            imagen,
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
            %(pais)s,
            %(imagen)s,
            %(tiempo_preparacion)s,
            TRUE,
            %(dificultad)s,
            %(id_categoria)s,
            %(ingredientes)s,
            %(pasos)s,
            %(creado_por)s
        )
        RETURNING *
    """, {
        "nombre": nombre,
        "descripcion": descripcion,
        "pais": pais,
        "imagen": ruta_imagen,
        "tiempo_preparacion": tiempo_preparacion,
        "dificultad": dificultad,
        "id_categoria": id_categoria,
        "ingredientes": ingredientes,
        "pasos": pasos,
        "creado_por": user["id"]
    }, fetchone=True, commit=True)


# =========================
# ✏️ ACTUALIZAR RECETA
# =========================
@router.put("/{id}")
def update_receta(
    id: int,
    receta: dict,
    user: Annotated[dict, Depends(get_current_user)]
):
    if not receta:
        raise HTTPException(status_code=400, detail="No hay datos para actualizar")

    campos = ", ".join([f"{key} = %({key})s" for key in receta.keys()])
    receta["id"] = id

    updated = execute_query(
        f"""
        UPDATE recetas
        SET {campos}, fecha_modificacion = NOW()
        WHERE id = %(id)s
        RETURNING *
        """,
        receta,
        fetchone=True,
        commit=True
    )

    if not updated:
        raise HTTPException(status_code=404, detail="Receta no encontrada")

    return updated


# =========================
# ❌ ELIMINAR RECETA
# =========================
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