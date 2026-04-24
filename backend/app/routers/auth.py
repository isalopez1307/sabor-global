from fastapi import APIRouter, HTTPException, Depends
from fastapi.security import OAuth2PasswordRequestForm
from typing import Annotated

from app.db import execute_query
from app.utils.security import hash_password, verify_password, create_access_token, get_current_user
from app.schemas.usuario import UsuarioCreate
router = APIRouter(prefix="/api/v1/auth", tags=["auth"])

@router.post("/register")
def register(usuario: UsuarioCreate):
    existing = execute_query(
        "SELECT id FROM usuarios WHERE email=%(email)s",
        {"email": usuario.email},
        fetchone=True
    )

    if existing:
        raise HTTPException(status_code=400, detail="El email ya está registrado")

    hashed = hash_password(usuario.password)

    nuevo = execute_query("""
        INSERT INTO usuarios (tipo, nombre, apellidos, email, password, id_rol, habilitado)
        VALUES (%(tipo)s, %(nombre)s, %(apellidos)s, %(email)s, %(password)s, %(id_rol)s, TRUE)
        RETURNING id, tipo, nombre, apellidos, email, id_rol, habilitado
    """, {
        "tipo": usuario.tipo,
        "nombre": usuario.nombre,
        "apellidos": usuario.apellidos,
        "email": usuario.email,
        "password": hashed,
        "id_rol": usuario.id_rol
    }, fetchone=True, commit=True)

    return nuevo

@router.post("/login")
def login(form_data: Annotated[OAuth2PasswordRequestForm, Depends()]):
    user = execute_query(
        "SELECT * FROM usuarios WHERE email=%(email)s",
        {"email": form_data.username},
        fetchone=True
    )

    if not user or not verify_password(form_data.password, user["password"]):
        raise HTTPException(status_code=401, detail="Email o contraseña incorrectos")

    token = create_access_token({"sub": str(user["id"])})

    return {"access_token": token, "token_type": "bearer"}

@router.get("/me")
def me(current_user: Annotated[dict, Depends(get_current_user)]):
    return current_user