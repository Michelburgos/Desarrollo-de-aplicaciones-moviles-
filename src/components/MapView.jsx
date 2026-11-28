import { useEffect, useRef, useState } from "react";
import {
  IonButton, IonChip, IonItem, IonLabel, IonList, IonText, IonToggle,
} from "@ionic/react";
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from "react-leaflet";
import { useGeolocation } from "../hooks/useGeolocation";
import useNetwork from "../hooks/useNetwork";
import { useAccelerometer } from "../hooks/useAccelerometer";
import { useDevice } from "../hooks/useDevice";
import { useHaptics } from "../hooks/useHaptics";
import { useFilesystem } from "../hooks/useFilesystem";
import { useLocalNotifications } from "../hooks/useLocalNotifications";
import { getAddress, getNearbyPlaces } from "../services/opencagedata";
import { distanciaTotal } from "../helpers/geo";
import "./MapView.css";

const IDLE_NOTIFY_MS = 60000; // 1 min sin moverse -> aviso
const AUTO_STOP_MS = 20000; // 20 s sin moverse -> detiene (modo automático)
const FAST_MS = 7; // m/s (~25 km/h) -> aviso de velocidad alta
const LOW_BATTERY = 0.15; // 15 %

const RecenterMap = ({ position }) => {
  const map = useMap();
  useEffect(() => {
    map.setView([position?.latitude ?? 0, position?.longitude ?? 0]);
  }, [position]);
  return null;
};

const MapView = () => {
  const { currentPosition, getCurrentLocation, startTracking, stopTracking, isTracking } =
    useGeolocation();
  const { isOnline, connectionType } = useNetwork();
  const { isMoving, magnitude } = useAccelerometer({ interval: 200 });
  const { battery, refresh } = useDevice();
  const { vibrate } = useHaptics();
  const { writeFile, createDir } = useFilesystem();
  const { sendNotification, requestPermission } = useLocalNotifications();

  const [path, setPath] = useState([]);
  const [ready, setReady] = useState(false);
  const [address, setAddress] = useState(null);
  const [places, setPlaces] = useState([]);
  const [auto, setAuto] = useState(false);
  const [mensaje, setMensaje] = useState("");

  const pathRef = useRef([]);
  const startedAt = useRef(null);
  const lastMove = useRef(Date.now());
  const guardado = useRef(false);
  const avisos = useRef({ idle: false, offline: false, fast: false });

  useEffect(() => {
    getCurrentLocation();
    requestPermission();
  }, []);

  // Nueva posición: dibuja la ruta y revisa velocidad alta
  useEffect(() => {
    if (!currentPosition) return;
    setReady(true);

    if (isTracking) {
      const punto = {
        lat: currentPosition.latitude,
        lng: currentPosition.longitude,
        t: Date.now(),
        speed: currentPosition.speed ?? null,
      };
      pathRef.current = [...pathRef.current, punto];
      setPath(pathRef.current);

      const speed = currentPosition.speed ?? 0;
      if (speed > FAST_MS && !avisos.current.fast) {
        avisos.current.fast = true;
        sendNotification({ title: "Te mueves muy rápido", body: "Revisa tu velocidad." });
      } else if (speed <= FAST_MS) {
        avisos.current.fast = false;
      }
    }
  }, [currentPosition]);

  // Acelerómetro: recuerda cuándo fue la última vez que te moviste
  useEffect(() => {
    if (isMoving) {
      lastMove.current = Date.now();
      avisos.current.idle = false;
    }
  }, [isMoving, magnitude]);

  // Modo automático: inicia al detectar movimiento
  useEffect(() => {
    if (auto && isMoving && !isTracking) iniciar();
  }, [auto, isMoving, isTracking]);

  // Mientras hay tracking: revisa si llevas rato quieto y actualiza la batería
  useEffect(() => {
    if (!isTracking) return;

    const id = setInterval(() => {
      const quieto = Date.now() - lastMove.current;

      if (auto && quieto > AUTO_STOP_MS) {
        detener();
        return;
      }
      if (quieto > IDLE_NOTIFY_MS && !avisos.current.idle) {
        avisos.current.idle = true;
        sendNotification({
          title: "Sigues ahí?",
          body: "Llevas mucho tiempo sin moverte.",
        });
      }
      refresh(); // actualiza la batería
    }, 10000);

    return () => clearInterval(id);
  }, [isTracking, auto]);

  // Batería baja: detiene y guarda
  useEffect(() => {
    if (!battery || !isTracking) return;
    if (battery.batteryLevel < LOW_BATTERY && !battery.isCharging) {
      detener();
      sendNotification({
        title: "Batería baja",
        body: "Se detuvo el seguimiento y se guardó tu recorrido.",
      });
    }
  }, [battery]);

  // Sin conexión mientras hay tracking
  useEffect(() => {
    if (!isOnline && isTracking && !avisos.current.offline) {
      avisos.current.offline = true;
      sendNotification({
        title: "Sin conexión",
        body: "Perdiste la conexión. El recorrido se sigue guardando.",
      });
    }
    if (isOnline) avisos.current.offline = false;
  }, [isOnline]);

  const iniciar = async () => {
    pathRef.current = [];
    setPath([]);
    guardado.current = false;
    startedAt.current = Date.now();
    lastMove.current = Date.now();
    avisos.current = { idle: false, offline: false, fast: false };
    setMensaje("");
    await vibrate(300); // vibra al iniciar
    await startTracking();
  };

  const detener = async () => {
    await stopTracking();

    const puntos = pathRef.current;
    if (puntos.length > 1 && !guardado.current) {
      guardado.current = true;
      const ahora = new Date();
      const hora = ahora.toTimeString().slice(0, 8).replace(/:/g, "-");
      const nombre = `${ahora.toLocaleDateString("en-CA")}_${hora}`;

      await createDir({ path: "tracking" });
      const ok = await writeFile({
        path: `tracking/${nombre}.json`,
        data: {
          startedAt: startedAt.current,
          endedAt: Date.now(),
          distance_m: Math.round(distanciaTotal(puntos)),
          points: puntos,
        },
      });
      setMensaje(ok ? "Recorrido guardado en el historial" : "No se pudo guardar el recorrido");
    }
  };

  const handleGetAddress = async () => {
    if (!currentPosition) return;
    const data = await getAddress(currentPosition.latitude, currentPosition.longitude);
    setAddress(data);
  };

  const handleNearby = async (query) => {
    if (!currentPosition) return;
    const results = await getNearbyPlaces(
      query,
      currentPosition.latitude,
      currentPosition.longitude
    );
    setPlaces(results);
  };

  return (
    <>
      <div style={{ padding: "8px 12px" }}>
        <IonChip color={isOnline ? "success" : "danger"}>
          {isOnline ? `Conectado (${connectionType})` : "Sin conexión"}
        </IonChip>
        {battery && (
          <IonChip>Batería {Math.round(battery.batteryLevel * 100)}%</IonChip>
        )}
        <IonChip color={isMoving ? "warning" : "medium"}>
          {isMoving ? "En movimiento" : "Quieto"}
        </IonChip>
      </div>

      {ready ? (
        <MapContainer
          center={[currentPosition.latitude, currentPosition.longitude]}
          zoom={18}
          className="map-container"
        >
          <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
          <RecenterMap position={currentPosition} />
          <Marker position={[currentPosition.latitude, currentPosition.longitude]} />
          <Polyline positions={path.map((p) => [p.lat, p.lng])} />
          {places.map((p, i) => (
            <Marker key={i} position={[p.geometry.lat, p.geometry.lng]}>
              <Popup>{p.formatted}</Popup>
            </Marker>
          ))}
        </MapContainer>
      ) : (
        <div
          className="map-container"
          style={{ display: "flex", alignItems: "center", justifyContent: "center" }}
        >
          <p>Obteniendo ubicación...</p>
        </div>
      )}

      <IonItem>
        <IonLabel>Modo automático (acelerómetro)</IonLabel>
        <IonToggle checked={auto} onIonChange={(e) => setAuto(e.detail.checked)} />
      </IonItem>

      <div style={{ padding: "0 12px" }}>
        <IonButton disabled={isTracking} onClick={iniciar}>
          Iniciar
        </IonButton>
        <IonButton disabled={!isTracking} color="danger" onClick={detener}>
          Detener
        </IonButton>
        <IonButton onClick={getCurrentLocation}>Obtener ubicación</IonButton>
        <IonButton disabled={!isOnline || !ready} onClick={handleGetAddress}>
          Obtener dirección
        </IonButton>
      </div>

      {!isOnline && (
        <IonText color="danger">
          <p style={{ padding: "0 12px" }}>
            Sin conexión: la dirección y los lugares cercanos no están disponibles.
          </p>
        </IonText>
      )}
      {mensaje && <p style={{ padding: "0 12px" }}>{mensaje}</p>}
      <p style={{ padding: "0 12px" }}>{address?.results?.[0]?.formatted}</p>

      <div style={{ padding: "0 12px" }}>
        <strong>Lugares cercanos</strong>
        <div>
          {["restaurante", "farmacia", "café"].map((q) => (
            <IonButton
              key={q}
              size="small"
              fill="outline"
              disabled={!isOnline || !ready}
              onClick={() => handleNearby(q)}
            >
              {q}
            </IonButton>
          ))}
        </div>
      </div>

      <IonList>
        {places.map((p, i) => (
          <IonItem key={i}>
            <IonLabel className="ion-text-wrap">{p.formatted}</IonLabel>
          </IonItem>
        ))}
      </IonList>
    </>
  );
};

export default MapView;