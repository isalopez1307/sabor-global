import psycopg2
from psycopg2.extras import RealDictCursor
from app import config

def get_db_connection():
    return psycopg2.connect(
        database=config.DB_NAME,
        user=config.DB_USER,
        password=config.DB_PASSWORD,
        host=config.DB_HOST,
        port=config.DB_PORT
    )

def execute_query(query: str, params: dict | None = None, fetchone=False, fetchall=False, commit=False):
    conn = get_db_connection()
    cursor = conn.cursor(cursor_factory=RealDictCursor)

    try:
        cursor.execute(query, params or {})

        data = None
        if fetchone:
            data = cursor.fetchone()
        if fetchall:
            data = cursor.fetchall()
        if commit:
            conn.commit()

        return data

    except Exception as e:
        conn.rollback()
        raise e

    finally:
        cursor.close()
        conn.close()