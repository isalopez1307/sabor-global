from fastapi import Depends, HTTPException, status
from typing import Annotated

from app.utils.security import get_current_user
from app.db import execute_query


# 🔐 Usuario actual (ya validado por token)
CurrentUser = Annotated[dict, Depends(get_current_user)]


# 🔒 Solo usuarios activos
def get_current_active_user(current_user: CurrentUser):
    if not current_user.get("habilitado"):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Usuario deshabilitado"
        )
    return current_user


# 👑 Solo admins (opcional si usas roles)
def get_current_admin_user(current_user: CurrentUser):
    # Asumiendo que id_rol = 1 es admin
    if current_user.get("id_rol") != 1:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No tienes permisos de administrador"
        )
    return current_user


# 🔍 Validar que una receta existe
def get_receta_or_404(id: int):
    receta = execute_query(
        "SELECT * FROM recetas WHERE id=%(id)s",
        {"id": id},
        fetchone=True
    )

    if not receta:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Receta no encontrada"
        )

    return receta


# 🔍 Validar que una categoría existe
def get_categoria_or_404(id: int):
    categoria = execute_query(
        "SELECT * FROM categorias WHERE id=%(id)s",
        {"id": id},
        fetchone=True
    )

    if not categoria:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Categoría no encontrada"
        )

    return categoria


# 🔍 Validar que un usuario existe
def get_usuario_or_404(id: int):
    usuario = execute_query(
        "SELECT id, nombre, email, habilitado FROM usuarios WHERE id=%(id)s",
        {"id": id},
        fetchone=True
    )

    if not usuario:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Usuario no encontrado"
        )

    return usuario