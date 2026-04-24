from fastapi import APIRouter, HTTPException, Depends
from typing import Annotated
from app.db import execute_query
from app.utils.security import get_current_user
from app.schemas.usuario import UsuarioUpdate

router = APIRouter(prefix="/api/v1/usuarios", tags=["usuarios"])

@router.get("")
def get_usuarios(user: Annotated[dict, Depends(get_current_user)]):
    return execute_query(
        "SELECT id, tipo, nombre, apellidos, email, id_rol, habilitado FROM usuarios ORDER BY id",
        fetchall=True
    )

@router.get("/{id}")
def get_usuario(id: int, user: Annotated[dict, Depends(get_current_user)]):
    usuario = execute_query(
        "SELECT id, tipo, nombre, apellidos, email, id_rol, habilitado FROM usuarios WHERE id=%(id)s",
        {"id": id},
        fetchone=True
    )

    if not usuario:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    return usuario

@router.put("/{id}")
def update_usuario(id: int, usuario: UsuarioUpdate, user: Annotated[dict, Depends(get_current_user)]):
    data = usuario.model_dump(exclude_unset=True)

    if not data:
        raise HTTPException(status_code=400, detail="No hay datos para actualizar")

    campos = ", ".join([f"{key}=%({key})s" for key in data.keys()])
    data["id"] = id

    updated = execute_query(
        f"UPDATE usuarios SET {campos}, fecha_modificacion=NOW() WHERE id=%(id)s RETURNING id, nombre, email, habilitado",
        data,
        fetchone=True,
        commit=True
    )

    if not updated:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    return updated

@router.delete("/{id}")
def delete_usuario(id: int, user: Annotated[dict, Depends(get_current_user)]):
    deleted = execute_query(
        "UPDATE usuarios SET habilitado=FALSE WHERE id=%(id)s RETURNING id",
        {"id": id},
        fetchone=True,
        commit=True
    )

    if not deleted:
        raise HTTPException(status_code=404, detail="Usuario no encontrado")

    return {"message": "Usuario deshabilitado"}