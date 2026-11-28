import { useEffect, useState } from "react";
import {
  IonContent, IonHeader, IonItem, IonLabel, IonList, IonPage,
  IonTitle, IonToolbar, useIonViewWillEnter,
} from "@ionic/react";
import { MapContainer, Polyline, TileLayer, useMap } from "react-leaflet";
import { useFilesystem } from "../hooks/useFilesystem";
import { formatDuracion } from "../helpers/geo";
import "../components/MapView.css";

const FitRoute = ({ positions }) => {
  const map = useMap();
  useEffect(() => {
    map.invalidateSize();
    if (positions.length > 1) map.fitBounds(positions);
  }, [positions]);
  return null;
};

function HistoryPage() {
  const { listFiles, readFile } = useFilesystem();
  const [dia, setDia] = useState(new Date().toLocaleDateString("en-CA")); // YYYY-MM-DD
  const [recorridos, setRecorridos] = useState([]);
  const [seleccionado, setSeleccionado] = useState(null);

  const cargar = async () => {
    const files = await listFiles({ path: "tracking" });
    const nombres = files
      .map((f) => f.name ?? f)
      .filter((n) => n.endsWith(".json") && n.startsWith(dia));

    const datos = [];
    for (const nombre of nombres) {
      const contenido = await readFile({ path: `tracking/${nombre}` });
      if (contenido) datos.push({ nombre, ...contenido });
    }
    setRecorridos(datos);
    setSeleccionado(null);
  };

  useEffect(() => {
    cargar();
  }, [dia]);

  useIonViewWillEnter(() => {
    cargar();
  });

  const positions = seleccionado ? seleccionado.points.map((p) => [p.lat, p.lng]) : [];

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Historial</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent>
        <div style={{ padding: 12 }}>
          <label>
            Día:{" "}
            <input type="date" value={dia} onChange={(e) => setDia(e.target.value)} />
          </label>
        </div>

        {recorridos.length === 0 && (
          <p style={{ padding: "0 12px" }}>No hay recorridos guardados este día.</p>
        )}

        <IonList>
          {recorridos.map((r) => (
            <IonItem key={r.nombre} button onClick={() => setSeleccionado(r)}>
              <IonLabel>
                <h2>{new Date(r.startedAt).toLocaleTimeString("es-CO")}</h2>
                <p>
                  {(r.distance_m / 1000).toFixed(2)} km ·{" "}
                  {formatDuracion(r.endedAt - r.startedAt)}
                </p>
              </IonLabel>
            </IonItem>
          ))}
        </IonList>

        {seleccionado && positions.length > 1 && (
          <MapContainer center={positions[0]} zoom={16} className="map-container">
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <FitRoute positions={positions} />
            <Polyline positions={positions} />
          </MapContainer>
        )}
      </IonContent>
    </IonPage>
  );
}

export default HistoryPage;