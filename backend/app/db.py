import os
import psycopg2
from psycopg2.extras import RealDictCursor
from dotenv import load_dotenv


load_dotenv()


def get_db_connection():
    return psycopg2.connect(
        database=os.getenv("DB_NAME"),
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD"),
        host=os.getenv("DB_HOST", "localhost"),
        port=os.getenv("DB_PORT", "5432")
    )


def execute_query(
    query: str,
    params: dict | tuple | None = None,
    fetchone: bool = False,
    fetchall: bool = False,
    commit: bool = False
):
    conn = get_db_connection()
    cursor = conn.cursor(cursor_factory=RealDictCursor)

    try:
        cursor.execute(query, params or {})

        result = None

        if fetchone:
            result = cursor.fetchone()

        if fetchall:
            result = cursor.fetchall()

        if commit:
            conn.commit()

        return result

    except Exception as error:
        conn.rollback()
        raise error

    finally:
        cursor.close()
        conn.close()