import os

import psycopg


def get_connection():
    """Ouvre une connexion PostgreSQL."""
    return psycopg.connect(
        # Valeurs par defaut utilisees pour le developpement local.
        host=os.getenv("DB_HOST", "localhost"),
        port=int(os.getenv("DB_PORT", "5432")),
        dbname=os.getenv("DB_NAME", "cadastre"),
        user=os.getenv("DB_USER", "postgres"),
        password=os.getenv("DB_PASSWORD", "postgres"),
    )
