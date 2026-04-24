from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.db import get_connection

app = FastAPI(title="Cadastre API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://127.0.0.1:5173", "http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


MOCK_OWNERS = {
    "020940000A0001": {
        "idu": "020940000A0001",
        "siren": "552100554",
        "owner_name": "COMMUNE DE BLESMES",
        "source": "mock",
    },
    "020220000B0627": {
        "idu": "020220000B0627",
        "siren": "217000028",
        "owner_name": "COMMUNE D'ARCY-SAINTE-RESTITUE",
        "source": "mock",
    },
}


# Requete de base reutilisee dans les routes des parcelles.
PARCELLE_SELECT = """
    SELECT
        gid,
        idu,
        numero,
        feuille,
        section,
        code_dep,
        nom_com,
        code_com,
        contenance,
        ST_AsGeoJSON(ST_Transform(geom, 4326))::json AS geometry
    FROM public.parcelles
    WHERE geom IS NOT NULL
"""


def build_feature(row):
    """Construit un objet GeoJSON a partir d'une ligne SQL."""
    return {
        "type": "Feature",
        "geometry": row[9],
        "properties": {
            "gid": row[0],
            "idu": row[1],
            "numero": row[2],
            "feuille": row[3],
            "section": row[4],
            "code_dep": row[5],
            "nom_com": row[6],
            "code_com": row[7],
            "contenance": row[8],
        },
    }


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/parcelles")
def get_parcelles(limit: int = 200):
    """Retourne une liste courte de parcelles pour la carte."""
    query = f"""
        {PARCELLE_SELECT}
        LIMIT %s
    """

    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(query, (limit,))
            rows = cur.fetchall()

    # Transformation des lignes SQL en objets GeoJSON.
    features = [build_feature(row) for row in rows]

    return {
        "type": "FeatureCollection",
        "features": features,
    }


@app.get("/parcelles/{idu}")
def get_parcelle_by_idu(idu: str):
    """Retourne une parcelle a partir de son identifiant cadastral."""
    query = f"""
        {PARCELLE_SELECT}
        AND idu = %s
        LIMIT 1
    """

    with get_connection() as conn:
        with conn.cursor() as cur:
            cur.execute(query, (idu,))
            row = cur.fetchone()

    if not row:
        raise HTTPException(status_code=404, detail="Parcelle non trouvee")

    return build_feature(row)


@app.get("/parcelles/{idu}/owner")
def get_parcelle_owner(idu: str):
    """
    Simule une reponse MAJIC.
    La vraie API n'etait pas fournie dans l'enonce.
    """
    owner = MOCK_OWNERS.get(idu)

    if owner:
        return owner

    # On garde la meme structure de reponse meme si aucune donnee mockee n'existe.
    return {
        "idu": idu,
        "siren": None,
        "owner_name": None,
        "source": "mock",
        "message": "Aucune donnee MAJIC mockee pour cette parcelle",
    }
