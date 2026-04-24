from fastapi import FastAPI
from app.routers import auth, usuarios, recetas, categorias, favoritos
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(
    title="Sabor Global API",
    description="API REST para gestión de recetas, usuarios, categorías y favoritos.",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
@app.get("/")
def root():
    return {
        "message": "Bienvenido a la API de Sabor Global",
        "docs": "/docs",
        "redoc": "/redoc",
        "api": "/api/v1"
    }

@app.get("/info")
def info():
    return {
        "project": "Sabor Global",
        "resources": {
            "auth": "/api/v1/auth",
            "usuarios": "/api/v1/usuarios",
            "recetas": "/api/v1/recetas",
            "categorias": "/api/v1/categorias",
            "favoritos": "/api/v1/favoritos"
        }
    }

app.include_router(auth.router)
app.include_router(usuarios.router)
app.include_router(categorias.router)
app.include_router(recetas.router)
app.include_router(favoritos.router)