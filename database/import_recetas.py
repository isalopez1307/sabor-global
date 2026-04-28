import json
import os
import psycopg2
from dotenv import load_dotenv

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ENV_PATH = os.path.join(BASE_DIR, "backend", ".env")
JSON_PATH = os.path.join(BASE_DIR, "frontend", "assets", "data", "recetas.json")

load_dotenv(ENV_PATH)

conn = psycopg2.connect(
    database=os.getenv("DB_NAME"),
    user=os.getenv("DB_USER"),
    password=os.getenv("DB_PASSWORD"),
    host=os.getenv("DB_HOST", "localhost"),
    port=os.getenv("DB_PORT", "5432")
)

cursor = conn.cursor()

with open(JSON_PATH, "r", encoding="utf-8") as file:
    recetas = json.load(file)

cursor.execute("""
    INSERT INTO categorias (nombre)
    VALUES ('Recetas internacionales')
    ON CONFLICT (nombre) DO NOTHING
""")

cursor.execute("SELECT id FROM categorias WHERE nombre = 'Recetas internacionales'")
id_categoria = cursor.fetchone()[0]

cursor.execute("SELECT id FROM usuarios WHERE email = 'admin@sabor.com'")
admin = cursor.fetchone()

if not admin:
    raise Exception("No existe admin@sabor.com. Ejecuta seed.sql primero.")

creado_por = admin[0]

for receta in recetas:
    nombre = receta.get("nombre")
    pais = receta.get("pais", "Internacional")
    imagen = receta.get("imagen")
    tiempo = receta.get("tiempo", "0")
    dificultad = receta.get("dificultad", "Media")
    ingredientes = receta.get("ingredientes", [])
    pasos = receta.get("pasos", [])

    tiempo_num = "".join([c for c in str(tiempo) if c.isdigit()])
    tiempo_preparacion = int(tiempo_num) if tiempo_num else 1

    descripcion = receta.get("descripcion") or f"Receta típica de {pais}."

    if isinstance(ingredientes, list):
        ingredientes_txt = ", ".join(ingredientes)
    else:
        ingredientes_txt = str(ingredientes)

    if isinstance(pasos, list):
        pasos_txt = "\n".join(pasos)
    else:
        pasos_txt = str(pasos)

    cursor.execute("""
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
            %s, %s, %s, %s, %s, TRUE, %s, %s, %s, %s, %s
        )
        ON CONFLICT (nombre) DO UPDATE SET
            descripcion = EXCLUDED.descripcion,
            pais = EXCLUDED.pais,
            imagen = EXCLUDED.imagen,
            tiempo_preparacion = EXCLUDED.tiempo_preparacion,
            dificultad = EXCLUDED.dificultad,
            id_categoria = EXCLUDED.id_categoria,
            ingredientes = EXCLUDED.ingredientes,
            pasos = EXCLUDED.pasos,
            creado_por = EXCLUDED.creado_por,
            disponibilidad = TRUE,
            fecha_modificacion = NOW()
    """, (
        nombre,
        descripcion,
        pais,
        imagen,
        tiempo_preparacion,
        dificultad,
        id_categoria,
        ingredientes_txt,
        pasos_txt,
        creado_por
    ))

conn.commit()
cursor.close()
conn.close()

print(f"Se importaron {len(recetas)} recetas correctamente.")