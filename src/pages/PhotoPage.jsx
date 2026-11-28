import { useState } from "react";
import { IonButton, IonContent, IonHeader, IonPage, IonTitle, IonToolbar } from "@ionic/react";
import { useCamera } from "../hooks/useCamera";
import { useGeolocation } from "../hooks/useGeolocation";
import useNetwork from "../hooks/useNetwork";
import { getAddress } from "../services/opencagedata";


const aplicarMarca = (src, lineas) =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0);

      const size = Math.max(16, Math.round(img.width / 28));
      const alto = lineas.length * size * 1.3 + size;

      ctx.fillStyle = "rgba(0,0,0,0.55)";
      ctx.fillRect(0, img.height - alto, img.width, alto);

      ctx.fillStyle = "#fff";
      ctx.font = `bold ${size}px sans-serif`;
      lineas.forEach((linea, i) => {
        ctx.fillText(linea, size, img.height - alto + size * 0.5 + size + i * size * 1.3);
      });

      resolve(canvas.toDataURL("image/jpeg", 0.9));
    };
    img.src = src;
  });

function PhotoPage() {
  const { takePhoto } = useCamera();
  const { getCurrentLocation } = useGeolocation();
  const { isOnline } = useNetwork();
  const [foto, setFoto] = useState(null);
  const [cargando, setCargando] = useState(false);

  const tomar = async () => {
    setCargando(true);
    try {
      const coords = await getCurrentLocation();
      const webPath = await takePhoto();

      const lineas = [new Date().toLocaleString("es-CO")];
      if (coords) {
        lineas.push(`Lat ${coords.latitude.toFixed(5)}, Lng ${coords.longitude.toFixed(5)}`);
        if (isOnline) {
          try {
            const data = await getAddress(coords.latitude, coords.longitude);
            const direccion = data?.results?.[0]?.formatted;
            if (direccion) lineas.push(direccion);
          } catch (_) {
            /* sin dirección, solo coordenadas */
          }
        }
      }

      setFoto(await aplicarMarca(webPath, lineas));
    } finally {
      setCargando(false);
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Foto con ubicación</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        <IonButton expand="block" disabled={cargando} onClick={tomar}>
          {cargando ? "Procesando..." : "Tomar foto con ubicación"}
        </IonButton>

        {foto && (
          <>
            <img src={foto} alt="Foto con ubicación" style={{ width: "100%", marginTop: 16 }} />
            <IonButton expand="block" fill="outline" href={foto} download="foto-ubicacion.jpg">
              Descargar
            </IonButton>
          </>
        )}
      </IonContent>
    </IonPage>
  );
}

export default PhotoPage;