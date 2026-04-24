import React, { useEffect, useState } from "react";
import L from "leaflet";

const API_BASE_URL = "http://127.0.0.1:8000";

function App() {
  const [parcelles, setParcelles] = useState(null);
  const [selectedParcelle, setSelectedParcelle] = useState(null);
  const [ownerInfo, setOwnerInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const map = L.map("map").setView([49.5, 3.5], 8);

    // Ajout du fond de carte OpenStreetMap.
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(map);

    let geoJsonLayer = null;

    async function loadParcelles() {
      try {
        const response = await fetch(`${API_BASE_URL}/parcelles?limit=200`);

        if (!response.ok) {
          throw new Error(`Erreur API: ${response.status}`);
        }

        const data = await response.json();
        setParcelles(data);
        setError("");

        // Affichage des parcelles sur la carte.
        geoJsonLayer = L.geoJSON(data, {
          style: {
            color: "#ff0000",
            weight: 3,
            fillColor: "#ff4d4d",
            fillOpacity: 0.45,
          },
          onEachFeature: (feature, layer) => {
            layer.on("click", () => {
              handleParcelleClick(feature.properties.idu);
            });

            // On change un peu le style au survol pour mieux voir la parcelle.
            layer.on("mouseover", () => {
              layer.setStyle({
                color: "#b30000",
                weight: 4,
                fillOpacity: 0.6,
              });
            });

            layer.on("mouseout", () => {
              layer.setStyle({
                color: "#ff0000",
                weight: 3,
                fillOpacity: 0.45,
              });
            });
          },
        }).addTo(map);

        const bounds = geoJsonLayer.getBounds();
        if (bounds.isValid()) {
          map.fitBounds(bounds, { padding: [40, 40] });
          if (map.getZoom() > 17) {
            map.setZoom(17);
          }
        }
      } catch (err) {
        console.error(err);
        setError("Impossible de charger les parcelles.");
      } finally {
        setLoading(false);
      }
    }

    async function handleParcelleClick(idu) {
      try {
        setError("");
        setOwnerInfo(null);

        // Lecture des details de la parcelle selectionnee.
        const parcelleResponse = await fetch(`${API_BASE_URL}/parcelles/${idu}`);
        if (!parcelleResponse.ok) {
          throw new Error("Erreur lors du chargement de la parcelle");
        }

        const parcelleData = await parcelleResponse.json();
        setSelectedParcelle(parcelleData.properties);

        // Lecture des donnees proprietaire depuis la route MAJIC mockee.
        const ownerResponse = await fetch(`${API_BASE_URL}/parcelles/${idu}/owner`);
        if (!ownerResponse.ok) {
          throw new Error("Erreur lors du chargement du proprietaire");
        }

        const ownerData = await ownerResponse.json();
        setOwnerInfo(ownerData);
      } catch (err) {
        console.error(err);
        setError("Impossible de charger la parcelle selectionnee.");
      }
    }

    loadParcelles();

    return () => {
      if (geoJsonLayer) {
        geoJsonLayer.remove();
      }
      map.remove();
    };
  }, []);

  return (
    <div style={{ width: "100%", height: "100vh", position: "relative" }}>
      <aside className="info-panel">
        <h1>Cadastre Aisne</h1>
        <p>{loading ? "Chargement..." : "Application chargee"}</p>

        {error && <p className="error-text">{error}</p>}

        {parcelles && <p>{parcelles.features.length} parcelles chargees</p>}

        {selectedParcelle && (
          <div>
            <h2>Parcelle selectionnee</h2>
            <p>
              <strong>IDU :</strong> {selectedParcelle.idu}
            </p>
            <p>
              <strong>Numero :</strong> {selectedParcelle.numero}
            </p>
            <p>
              <strong>Section :</strong> {selectedParcelle.section}
            </p>
            <p>
              <strong>Commune :</strong> {selectedParcelle.nom_com}
            </p>
            <p>
              <strong>Code commune :</strong> {selectedParcelle.code_com}
            </p>
            <p>
              <strong>Contenance :</strong> {selectedParcelle.contenance}
            </p>
          </div>
        )}

        {ownerInfo && (
          <div>
            <h2>Proprietaire</h2>
            <p>
              <strong>SIREN :</strong> {ownerInfo.siren || "Non disponible"}
            </p>
            <p>
              <strong>Nom :</strong> {ownerInfo.owner_name || "Non disponible"}
            </p>
            <p>
              <strong>Source :</strong> {ownerInfo.source}
            </p>
          </div>
        )}
      </aside>

      <div id="map" style={{ width: "100%", height: "100%" }} />
    </div>
  );
}

export default App;
