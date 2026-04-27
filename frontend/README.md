# Sabor Global 🍽️

Proyecto web de recetas internacionales con frontend + API REST desarrollada con FastAPI y PostgreSQL.

---

# Tecnologías utilizadas

## Frontend
- HTML5
- CSS3
- JavaScript
- jQuery

## Backend
- FastAPI
- Python
- PostgreSQL
- JWT Authentication
- psycopg2

---

# Estructura del proyecto

```bash
sabor-global/
│
├── backend/
│   ├── app/
│   │   ├── routers/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── db.py
│   │   └── main.py
│   └── .env
│
├── database/
│   ├── schema.sql
│   ├── seed.sql
│   └── import_recetas.py
│
└── frontend/
    ├── assets/
    └── pages/
```

---

# Base de datos PostgreSQL

## Crear base de datos

Crear una base llamada:

```sql
CREATE DATABASE sabor_global;
```

---

## Ejecutar esquema

Ejecutar:

```sql
database/schema.sql
```

Crea las tablas:

- roles
- usuarios
- categorias
- recetas
- recetas_favoritas

---

## Ejecutar datos iniciales

Ejecutar:

```sql
database/seed.sql
```

Inserta:

- roles
- categorías
- usuario admin

Credenciales iniciales:

```txt
admin@sabor.com
secret
```

---

## Importar recetas desde JSON

Ejecutar:

```bash
python3 database/import_recetas.py
```

Carga las recetas de:

```txt
frontend/assets/data/recetas.json
```

---

# Variables de entorno

Archivo:

```txt
backend/.env
```

Contenido:

```env
DB_NAME=sabor_global
DB_USER=postgres
DB_PASSWORD=TU_PASSWORD
DB_HOST=localhost
DB_PORT=5432

SECRET_KEY=clave_super_secreta_sabor_global_2026
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
```

---

# Ejecutar backend

Entrar en backend:

```bash
cd backend
```

Crear entorno virtual:

```bash
python3 -m venv .venv
```

Activar entorno:

```bash
source .venv/bin/activate
```

Instalar dependencias:

```bash
pip install -r requirements.txt
```

Ejecutar servidor:

```bash
uvicorn app.main:app --reload
```

API disponible en:

```txt
http://127.0.0.1:8000
```

Swagger:

```txt
http://127.0.0.1:8000/docs
```

---

# Endpoints principales

## Auth

```http
POST /api/v1/auth/register
POST /api/v1/auth/login
```

---

## Usuarios

```http
GET /api/v1/usuarios/me
```

---

## Recetas

```http
GET /api/v1/recetas
GET /api/v1/recetas/{id}
```

Filtros:

- categoría
- dificultad
- búsqueda por ingrediente

---

## Categorías

```http
GET /api/v1/categorias
```

---

## Favoritos

```http
POST /api/v1/favoritos/{id_receta}
GET /api/v1/favoritos
DELETE /api/v1/favoritos/{id_receta}
```

---

# Pruebas en Swagger

Login:

```txt
username: admin@sabor.com
password: secret
```

Luego autorizar y probar:

```http
GET /api/v1/recetas
GET /api/v1/recetas/1
GET /api/v1/categorias
POST /api/v1/favoritos/1
GET /api/v1/favoritos
```

---

# Ejecutar frontend

## Opción Live Server

Abrir:

```txt
frontend/pages/index.html
```

Usar:

```txt
Open with Live Server
```

---

## Opción servidor Python

```bash
cd frontend
python3 -m http.server 5500
```

Abrir:

```txt
http://localhost:5500/pages/index.html
```

---

# Funcionalidades implementadas

- Registro y login con JWT
- Gestión de usuarios
- CRUD de recetas
- Filtros por ingrediente/categoría
- Favoritos por usuario
- Perfil autenticado
- Documentación automática Swagger
- Importación inicial desde JSON
- Conexión segura con PostgreSQL

---

# Consultas SQL de prueba

Ver recetas:

```sql
SELECT * FROM recetas;
```

Buscar ingrediente:

```sql
SELECT *
FROM recetas
WHERE LOWER(ingredientes) LIKE '%pollo%';
```

Ver favoritos:

```sql
SELECT *
FROM recetas_favoritas;
```

---

# Autores

Proyecto desarrollado para Ingeniería Web II.

Lali Navarro
Isabella López
Carla Moreno