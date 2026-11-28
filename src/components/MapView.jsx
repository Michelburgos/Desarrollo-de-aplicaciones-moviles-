import { useEffect, useState } from "react";
import { IonIcon, IonModal, IonToast } from "@ionic/react";
import { add, locate, logOutOutline, thermometer, trendingUp, water } from "ionicons/icons";
import L from "leaflet";
import { MapContainer, Marker, Popup, TileLayer, useMap } from "react-leaflet";
import { useGeolocation } from "../hooks/useGeolocation";
import { useReportes } from "../hooks/useReportes";
import { getElevation, getWeather } from "../services/openmeteo";
import { CATEGORIAS, CAT_COLOR } from "../lib/categorias";
import Logo from "./Logo";
import Dato from "./Dato";
import ReportForm from "./ReportForm";
import "leaflet/dist/leaflet.css";
import "./MapView.css";

const CALI = [3.4516, -76.532];

const pinIcon = (categoria) =>
  L.divIcon({
    className: "",
    html: `<div class="au-pin" style="background:${CAT_COLOR[categoria] ?? CAT_COLOR.Otro}"></div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 26],
    popupAnchor: [0, -26],
  });

const meIcon = L.divIcon({
  className: "",
  html: '<div class="au-me"></div>',
  iconSize: [18, 18],
  iconAnchor: [9, 9],
});

const RecenterMap = ({ position }) => {
  const map = useMap();

  // Recalcula el tamaño siempre que el contenedor cambie
  useEffect(() => {
    const ro = new ResizeObserver(() => map.invalidateSize());
    ro.observe(map.getContainer());
    return () => ro.disconnect();
  }, [map]);

  useEffect(() => {
    if (position) map.setView([position.latitude, position.longitude], 18);
  }, [position]);

  return null;
};

const MapView = ({ onLogout }) => {
  const { currentPosition, getCurrentLocation } = useGeolocation();
  const { reportes, crear } = useReportes();

  const [clima, setClima] = useState(null);
  const [elevacion, setElevacion] = useState(null);
  const [cargandoClima, setCargandoClima] = useState(false);
  const [errorClima, setErrorClima] = useState("");
  const [errorUbicacion, setErrorUbicacion] = useState("");
  const [ubicando, setUbicando] = useState(false);
  const [abierto, setAbierto] = useState(false);
  const [toast, setToast] = useState("");

  const cargarClima = async (lat, lng) => {
    setCargandoClima(true);
    setErrorClima("");
    try {
      const [c, e] = await Promise.all([getWeather(lat, lng), getElevation(lat, lng)]);
      setClima(c);
      setElevacion(e);
    } catch (err) {
      setClima(null);
      setElevacion(null);
      setErrorClima("No se pudo consultar el clima del punto.");
    } finally {
      setCargandoClima(false);
    }
  };

  const ubicarme = async () => {
    setErrorUbicacion("");
    setClima(null);
    setElevacion(null);
    setUbicando(true);

    const coords = await getCurrentLocation();
    setUbicando(false);
    if (!coords) {
      setErrorUbicacion(
        "No se pudo obtener tu ubicación. Revisa que el permiso de ubicación esté activado."
      );
      return;
    }
    await cargarClima(coords.latitude, coords.longitude);
  };

  const reintentarClima = () => {
    if (currentPosition) cargarClima(currentPosition.latitude, currentPosition.longitude);
  };

  const alGuardar = () => {
    setAbierto(false);
    setToast("¡Reporte enviado! Gracias por cuidar tu campus.");
  };

  return (
    <div className="map-page">
      <MapContainer center={CALI} zoom={16} zoomControl={false} className="map-container">
        <TileLayer
          url="https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png"
          attribution="© OpenStreetMap contributors © CARTO"
          maxZoom={19}
        />
        <RecenterMap position={currentPosition} />

        {/* Marcador temporal de tu ubicación */}
        {currentPosition && (
          <Marker position={[currentPosition.latitude, currentPosition.longitude]} icon={meIcon}>
            <Popup>Tu ubicación actual</Popup>
          </Marker>
        )}

        {/* Un marcador por cada reporte guardado */}
        {reportes.map((r) => (
          <Marker key={r.id} position={[r.latitud, r.longitud]} icon={pinIcon(r.categoria)}>
            <Popup>
              <div className="pop">
                <div className="pop-cat" style={{ color: CAT_COLOR[r.categoria] }}>
                  {r.categoria}
                </div>
                <div className="pop-desc">{r.descripcion}</div>
                <div className="pop-date">
                  {new Date(r.created_at).toLocaleString("es-CO", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </div>
                <div className="pop-meta">
                  <span>🌡️ {r.temperatura_c.toFixed(1)} °C</span>
                  <span>💧 {r.humedad_pct.toFixed(0)} %</span>
                  {r.elevacion_m != null && <span>⛰️ {r.elevacion_m.toFixed(0)} m</span>}
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Cabecera flotante */}
      <header className="floating-header">
        <Logo size={40} />
        <div className="fh-text">
          <p className="fh-name">
            Alerta<span>U</span>
          </p>
          <p className="fh-sub">{reportes.length} reportes en el campus</p>
        </div>
        <button className="fh-logout" aria-label="Salir" onClick={onLogout}>
          <IonIcon icon={logOutOutline} />
        </button>
      </header>

      {/* Leyenda */}
      <div className="legend">
        {CATEGORIAS.map((c) => (
          <span key={c}>
            <i style={{ background: CAT_COLOR[c] }} />
            {c}
          </span>
        ))}
      </div>

      <div className="bottom-stack">
        <div className="fabs">
          <button className="fab-pill" onClick={ubicarme}>
            {ubicando ? <span className="spin" /> : <IonIcon icon={locate} />}
            Ubicarme
          </button>
          <button
            className="fab-main"
            aria-label="Crear reporte"
            disabled={!currentPosition}
            onClick={() => setAbierto(true)}
          >
            <IonIcon icon={add} />
          </button>
        </div>

        <div className="info-card">
          {errorUbicacion && (
            <div className="alert">
              <p>{errorUbicacion}</p>
              <button className="btn btn-outline btn-sm" onClick={ubicarme}>
                Reintentar
              </button>
            </div>
          )}

          {errorClima && (
            <div className="alert">
              <p>{errorClima}</p>
              <button className="btn btn-outline btn-sm" onClick={reintentarClima}>
                Reintentar
              </button>
            </div>
          )}

          {(clima || cargandoClima) && (
            <div className="datos">
              <Dato
                icon={thermometer}
                label="Temperatura"
                tone="tone-warn"
                value={clima ? `${clima.temperatura_c.toFixed(1)}°C` : null}
              />
              <Dato
                icon={water}
                label="Humedad"
                tone="tone-accent"
                value={clima ? `${clima.humedad_pct.toFixed(0)}%` : null}
              />
              <Dato
                icon={trendingUp}
                label="Elevación"
                tone="tone-info"
                value={elevacion != null ? `${elevacion.toFixed(0)} m` : null}
              />
            </div>
          )}

          {!currentPosition && !errorUbicacion && (
            <p className="hint">Toca "Ubicarme" para empezar un reporte.</p>
          )}
          {currentPosition && !clima && !cargandoClima && !errorClima && (
            <p className="hint">Listo. Toca el botón + para crear un reporte.</p>
          )}
        </div>
      </div>

      <IonModal
        className="report-modal"
        isOpen={abierto}
        onDidDismiss={() => setAbierto(false)}
      >
        <ReportForm
          coords={currentPosition}
          clima={clima}
          elevacion={elevacion}
          cargandoClima={cargandoClima}
          errorClima={errorClima}
          onRetryClima={reintentarClima}
          crear={crear}
          onSaved={alGuardar}
          onClose={() => setAbierto(false)}
        />
      </IonModal>

      <IonToast
        isOpen={!!toast}
        message={toast}
        duration={2500}
        position="top"
        color="success"
        onDidDismiss={() => setToast("")}
      />
    </div>
  );
};

export default MapView;