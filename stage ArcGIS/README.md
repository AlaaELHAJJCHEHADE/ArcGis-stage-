# Cadastre Aisne

Ce projet est une petite application web full-stack realisee pour l'exercice technique.

Elle permet :

- d'importer les donnees cadastrales du departement `02 - Aisne`
- de stocker ces donnees dans PostGIS
- d'exposer les parcelles avec une API FastAPI
- d'afficher les parcelles sur une carte OpenStreetMap
- de cliquer sur une parcelle pour voir ses informations
- d'afficher un SIREN proprietaire mocke pour simuler l'integration MAJIC

## Fonctionnalites

- import des donnees PCI Parcellaire Express
- stockage des parcelles dans PostgreSQL / PostGIS
- route API pour lire plusieurs parcelles
- route API pour lire une parcelle par `idu`
- route API mockee pour simuler MAJIC
- affichage cartographique avec Leaflet
- selection d'une parcelle par clic

## Stack technique

- PostgreSQL 16
- PostGIS 3.4
- Python + FastAPI
- React + Vite
- Leaflet
- Docker Compose

## Pourquoi ces choix

### PostgreSQL + PostGIS

J'ai choisi `PostgreSQL` avec `PostGIS` car c'est une solution standard pour stocker et manipuler des donnees geographiques.

Ce choix permet :

- de stocker les geometres des parcelles proprement
- de faire des transformations de projection
- de preparer facilement des donnees pour une API cartographique

### FastAPI

J'ai choisi `FastAPI` car il permet de creer une API simple et lisible rapidement.

Ce choix est adapte ici parce que :

- le code reste court
- les routes sont faciles a tester
- c'est pratique pour un exercice technique

### React + Vite

J'ai choisi `React` avec `Vite` pour avoir un frontend simple a lancer et rapide en developpement.

Ce choix permet :

- une structure claire
- un rafraichissement rapide pendant le developpement
- une base legere pour afficher la carte et les donnees

### Leaflet

J'ai choisi `Leaflet` car c'est une bibliotheque simple et classique pour afficher des donnees geographiques sur une carte web.

Je l'ai utilise directement au lieu de `react-leaflet` pour garder un comportement plus stable sur cette machine pendant le developpement.

### Docker Compose

J'ai choisi `Docker Compose` pour lancer la base PostGIS facilement et garder une installation reproductible.

Ce choix permet :

- de limiter les differences entre machines
- de garder une configuration simple dans le README

## Valeurs choisies dans le projet

### Base de donnees `cadastre`

J'ai choisi le nom `cadastre` car il correspond directement au contenu du projet et rend la configuration plus claire.

### Port PostgreSQL `5432`

J'ai garde `5432` car c'est le port par defaut de PostgreSQL. Cela evite une configuration inutilement compliquee.

### Utilisateur et mot de passe `postgres`

J'ai utilise `postgres / postgres` pour simplifier le developpement local.  
Dans un vrai projet, il faudrait utiliser des variables d'environnement et un mot de passe plus fort.

### Route `/parcelles?limit=200`

J'ai choisi la valeur `200` pour charger assez de parcelles afin de voir la fonctionnalite sur la carte, sans envoyer trop de donnees d'un coup.

Si on charge trop de parcelles, l'affichage devient moins lisible et le frontend devient plus lourd.

### Projection `EPSG:4326`

J'ai choisi `EPSG:4326` dans l'API car c'est le format le plus simple pour un affichage web avec OpenStreetMap et Leaflet.

### Zoom maximum `17`

J'ai limite le zoom automatique a `17` pour eviter un niveau de zoom trop fort apres `fitBounds`, ce qui peut rendre la navigation moins pratique.

### Style rouge des parcelles

J'ai choisi un contour rouge plus visible pour que les parcelles se distinguent facilement du fond OSM.

Comme une parcelle est souvent tres petite, un style trop discret la rend presque invisible.

## Structure du projet

```text
backend/
  app/
    db.py
    main.py
  requirements.txt

frontend/
  src/
    App.jsx
    index.css
    main.jsx
  index.html
  package.json

data/
docker-compose.yml
README.md
```

## Lancer la base de donnees

Verifier que Docker Desktop est demarre, puis lancer :

```powershell
docker compose up -d
```

Configuration utilisee :

- host : `localhost`
- port : `5432`
- database : `cadastre`
- user : `postgres`
- password : `postgres`

## Import des donnees cadastrales

Telecharger les donnees officielles PCI Parcellaire Express pour `02 - Aisne`, puis les extraire dans le dossier `data/`.

La couche utilisee dans le projet est :

```text
PARCELLE.SHP
```

La table cible est :

```sql
public.parcelles
```

## Lancer le backend

Depuis `backend/` :

```powershell
python -m pip install -r requirements.txt
uvicorn app.main:app --reload
```

Routes utiles :

- [http://127.0.0.1:8000/health](http://127.0.0.1:8000/health)
- [http://127.0.0.1:8000/parcelles?limit=200](http://127.0.0.1:8000/parcelles?limit=200)
- [http://127.0.0.1:8000/parcelles/020940000A0001](http://127.0.0.1:8000/parcelles/020940000A0001)

## Lancer le frontend

Depuis `frontend/` :

```powershell
npm install
npm run dev
```

Ouvrir :

- [http://localhost:5173](http://localhost:5173)

## Note sur MAJIC

L'enonce mentionne des fichiers MAJIC accessibles via API, mais il ne fournit pas :

- l'URL de l'API
- un token
- un login
- une documentation
- un exemple de requete

Pour cette raison, j'ai implemente une route mockee :

```http
GET /parcelles/{idu}/owner
```

Ce choix permet tout de meme de montrer le flux complet :

- clic sur une parcelle
- lecture des details cadastraux
- lecture des informations proprietaire
- affichage d'un SIREN

Dans un vrai projet, cette partie serait remplacee par un client vers la vraie API MAJIC.

## Bonus SIREN API

L'etape suivante serait d'appeler une vraie API SIREN a partir du numero retourne par MAJIC.

Cette partie n'est pas branchee ici car les acces externes n'etaient pas fournis dans l'exercice.


## Remarques
- le frontend utilise `Leaflet` directement pour rester simple et stable
- l'API retourne du `GeoJSON` pour faciliter l'affichage sur la carte

## Limites

- L'API MAJIC reelle n'a pas ete fournie dans l'enonce.
- La partie proprietaire est donc simulee avec des donnees mockees.
- Le projet est pret a etre branche sur une vraie API si les acces sont disponibles.


