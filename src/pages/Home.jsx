import { useState } from "react";
import {
  IonContent, IonHeader, IonPage, IonSearchbar, IonSpinner,
  IonText, IonTitle, IonToolbar,
} from "@ionic/react";
import { useGifs } from "../hooks/useGifs";
import GifCard from "../components/GifCard";
import "./Home.css";

function Home() {
  const [busqueda, setBusqueda] = useState("");
  const { data, error, cargando } = useGifs(busqueda);

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Buscador de GIFs</IonTitle>
        </IonToolbar>
        <IonToolbar>
          <IonSearchbar
            placeholder="Busca un GIF (ej. smile)"
            debounce={500}
            onIonInput={(e) => setBusqueda(e.detail.value ?? "")}
          />
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        {cargando && <IonSpinner className="centro" />}

        {error && (
          <IonText color="danger">
            <p>{error}</p>
          </IonText>
        )}

        {!cargando && !error && busqueda && data.length === 0 && (
          <p>No se encontraron GIFs para "{busqueda}"</p>
        )}

        {!busqueda && <p>Escribe algo arriba para buscar GIFs.</p>}

        <div className="gif-grid">
          {data.map((gif) => (
            <GifCard key={gif.id} gif={gif} />
          ))}
        </div>
      </IonContent>
    </IonPage>
  );
}

export default Home;