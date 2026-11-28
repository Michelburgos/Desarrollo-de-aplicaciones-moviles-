import { useEffect, useRef, useState } from "react";
import { IonContent, IonIcon } from "@ionic/react";
import {
  arrowBack, arrowForward, bulb, checkmark, construct, helpCircle,
  location, phonePortrait, refresh, send, thermometer, trendingUp, water,
} from "ionicons/icons";
import { useAccelerometer } from "../hooks/useAccelerometer";
import { CATEGORIAS, CAT_COLOR } from "../lib/categorias";
import Dato from "./Dato";
import "./ReportForm.css";

const PASOS = ["Ubicación", "Movimiento", "Descripción"];
const CAT_ICON = { "Obstáculo": construct, Infraestructura: bulb, Otro: helpCircle };

const ReportForm = ({
  coords, clima, elevacion, cargandoClima, errorClima,
  onRetryClima, crear, onSaved, onClose,
}) => {
  // autoStart false: solo escucha cuando el usuario toca "Capturar movimiento"
  const { acceleration, start, stop } = useAccelerometer({
    interval: 100,
    autoStart: false,
  });

  const [paso, setPaso] = useState(0);
  const [capturando, setCapturando] = useState(false);
  const [muestra, setMuestra] = useState(null); // última muestra válida
  const [categoria, setCategoria] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [guardando, setGuardando] = useState(false);
  const [errorGuardar, setErrorGuardar] = useState("");
  const timer = useRef(null);

  // Mientras captura, cada lectura nueva se guarda como última muestra
  useEffect(() => {
    if (capturando) setMuestra(acceleration);
  }, [acceleration]);

  // Si se cierra el formulario a mitad de la captura
  useEffect(() => {
    return () => clearTimeout(timer.current);
  }, []);

  const capturarMovimiento = async () => {
    setMuestra(null);
    setCapturando(true);
    await start();

    timer.current = setTimeout(async () => {
      await stop(); // detiene la escucha a los 3 segundos
      setCapturando(false);
    }, 3000);
  };

  const completo =
    coords && clima && muestra && categoria && descripcion.trim().length > 0;

  const guardar = async () => {
    if (!completo) return;
    setGuardando(true);
    setErrorGuardar("");

    const { error } = await crear({
      categoria,
      descripcion: descripcion.trim(),
      latitud: coords.latitude,
      longitud: coords.longitude,
      accel_x: muestra.x,
      accel_y: muestra.y,
      accel_z: muestra.z,
      temperatura_c: clima.temperatura_c,
      humedad_pct: clima.humedad_pct,
      elevacion_m: elevacion,
    });

    setGuardando(false);

    if (error) {
      setErrorGuardar("No se pudo guardar el reporte: " + error.message);
      return;
    }
    onSaved();
  };

  const verAccel = capturando ? acceleration : muestra;

  const puedeAvanzar =
    paso === 0 ? !!(coords && clima) : paso === 1 ? !!muestra && !capturando : !!completo;

  const faltan = [
    !coords && "ubicación",
    !clima && "clima",
    !muestra && "movimiento",
    !categoria && "categoría",
    descripcion.trim().length === 0 && "descripción",
  ].filter(Boolean);

  return (
    <IonContent>
      <div className="wizard">
        <header className="wiz-head">
          <div className="wiz-top">
            <button className="wiz-back" aria-label="Cerrar" onClick={onClose}>
              <IonIcon icon={arrowBack} />
            </button>
            <div>
              <small>Paso {paso + 1} de 3</small>
              <h1>{PASOS[paso]}</h1>
            </div>
          </div>
          <div className="progress">
            {PASOS.map((p, i) => (
              <span key={p} className={i <= paso ? "on" : ""} />
            ))}
          </div>
        </header>

        <div className="wiz-body">
          {/* Paso 1: ubicación */}
          {paso === 0 && (
            <>
              {coords ? (
                <div className="card">
                  <div className="loc-row">
                    <IonIcon icon={location} />
                    <p>
                      {coords.latitude.toFixed(5)}, {coords.longitude.toFixed(5)}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="alert">
                  <p>Primero toca "Ubicarme" en el mapa.</p>
                </div>
              )}

              {errorClima && (
                <div className="alert">
                  <p>{errorClima}</p>
                  <button className="btn btn-outline btn-sm" onClick={onRetryClima}>
                    Reintentar
                  </button>
                </div>
              )}

              {coords && (
                <div className="datos">
                  <Dato
                    icon={thermometer}
                    label="Temperatura"
                    tone="tone-warn"
                    value={clima ? `${clima.temperatura_c.toFixed(1)}°C` : cargandoClima ? null : "—"}
                  />
                  <Dato
                    icon={water}
                    label="Humedad"
                    tone="tone-accent"
                    value={clima ? `${clima.humedad_pct.toFixed(0)}%` : cargandoClima ? null : "—"}
                  />
                  <Dato
                    icon={trendingUp}
                    label="Elevación"
                    tone="tone-info"
                    value={elevacion != null ? `${elevacion.toFixed(0)} m` : cargandoClima ? null : "—"}
                  />
                </div>
              )}
            </>
          )}

          {/* Paso 2: movimiento */}
          {paso === 1 && (
            <>
              <div className="card mov">
                <div className={`mov-circle ${capturando ? "run" : ""}`}>
                  <IonIcon icon={phonePortrait} />
                </div>
                <p>
                  {capturando
                    ? "Mueve tu teléfono… (3 s)"
                    : muestra
                    ? "Muestra guardada. Puedes capturar de nuevo."
                    : "Captura 3 segundos de lecturas del acelerómetro."}
                </p>
                <button
                  className="btn btn-brand"
                  disabled={capturando}
                  onClick={capturarMovimiento}
                >
                  {capturando ? (
                    <span className="spin" />
                  ) : (
                    <IonIcon className="ico" icon={muestra ? refresh : phonePortrait} />
                  )}
                  {muestra && !capturando ? "Capturar de nuevo" : "Capturar movimiento"}
                </button>
              </div>

              <div className="axes">
                {["x", "y", "z"].map((eje) => (
                  <div key={eje} className="axis">
                    <small>Eje {eje}</small>
                    <b>{verAccel ? verAccel[eje].toFixed(2) : "—"}</b>
                    <em>m/s²</em>
                  </div>
                ))}
              </div>

              {muestra && !capturando && (
                <p className="ok-line">
                  <IonIcon icon={checkmark} /> Última muestra válida guardada
                </p>
              )}
              {!capturando && !muestra && (
                <p className="muted-text">
                  Mueve el teléfono mientras mide. Si no hay lecturas, vuelve a intentarlo.
                </p>
              )}
            </>
          )}

          {/* Paso 3: descripción */}
          {paso === 2 && (
            <>
              <p className="sec-title">Categoría</p>
              <div className="cats">
                {CATEGORIAS.map((c) => (
                  <button
                    key={c}
                    className={`cat ${categoria === c ? "on" : ""}`}
                    onClick={() => setCategoria(c)}
                  >
                    <span className="cat-ico" style={{ background: CAT_COLOR[c] }}>
                      <IonIcon icon={CAT_ICON[c]} />
                    </span>
                    {c}
                  </button>
                ))}
              </div>

              <p className="sec-title" style={{ paddingTop: 4 }}>Descripción</p>
              <textarea
                className="textarea"
                maxLength={1000}
                placeholder="Ej.: El sendero junto a la biblioteca está bloqueado por ramas caídas."
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
              />

              <div className="card summary">
                <p className="sec-title">Resumen</p>
                <dl>
                  <Fila k="Coordenadas" v={coords ? `${coords.latitude.toFixed(4)}, ${coords.longitude.toFixed(4)}` : null} />
                  <Fila k="Categoría" v={categoria || null} />
                  <Fila k="Temperatura" v={clima ? `${clima.temperatura_c.toFixed(1)} °C` : null} />
                  <Fila k="Humedad" v={clima ? `${clima.humedad_pct.toFixed(0)} %` : null} />
                  <Fila k="Elevación" v={elevacion != null ? `${elevacion.toFixed(0)} m` : null} />
                  <Fila
                    k="Acelerómetro"
                    v={muestra ? `${muestra.x.toFixed(2)} / ${muestra.y.toFixed(2)} / ${muestra.z.toFixed(2)}` : null}
                  />
                </dl>
                {faltan.length > 0 && <p className="warn">Falta: {faltan.join(", ")}</p>}
              </div>

              {errorGuardar && (
                <div className="alert">
                  <p>{errorGuardar}</p>
                </div>
              )}
            </>
          )}
        </div>

        <footer className="wiz-foot">
          <button
            className="btn btn-outline"
            disabled={paso === 0 || guardando}
            onClick={() => setPaso((p) => p - 1)}
          >
            <IonIcon className="ico" icon={arrowBack} /> Regresar
          </button>

          {paso < 2 ? (
            <button
              className="btn btn-brand"
              disabled={!puedeAvanzar}
              onClick={() => setPaso((p) => p + 1)}
            >
              Siguiente <IonIcon className="ico" icon={arrowForward} />
            </button>
          ) : (
            <button
              className="btn btn-brand"
              disabled={!completo || guardando}
              onClick={guardar}
            >
              {guardando ? <span className="spin" /> : <IonIcon className="ico" icon={send} />}
              {guardando ? "Enviando..." : errorGuardar ? "Reintentar" : "Enviar"}
            </button>
          )}
        </footer>
      </div>
    </IonContent>
  );
};

const Fila = ({ k, v }) => (
  <>
    <dt>{k}</dt>
    <dd className={v ? "" : "falta"}>{v ?? "Falta"}</dd>
  </>
);

export default ReportForm;