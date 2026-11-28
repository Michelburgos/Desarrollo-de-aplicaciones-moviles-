import { useState, useContext } from "react";
import {
  IonAvatar, IonButton, IonButtons, IonContent, IonHeader, IonIcon,
  IonInput, IonList, IonPage, IonTitle, IonToolbar,
} from "@ionic/react";
import { cameraOutline, personCircleOutline } from "ionicons/icons";
import { AuthContext } from "../context/AuthContext";
import { useTareas } from "../hooks/useTareas";
import { useAvatar } from "../hooks/useAvatar";
import TareaItem from "../components/TareaItem";

function Tareas() {
  const { user, logout } = useContext(AuthContext);
  const { tareas, crear, alternar, borrar } = useTareas();
  const { avatarUrl, existe, setExiste, subirAvatar } = useAvatar(user);
  const [titulo, setTitulo] = useState("");

  const agregar = async () => {
    if (!titulo.trim()) return;
    await crear(titulo.trim());
    setTitulo("");
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Mis tareas</IonTitle>
          <IonButtons slot="start">
            <IonButton onClick={subirAvatar}>
              {existe ? (
                <IonAvatar style={{ width: 36, height: 36 }}>
                  <img src={avatarUrl} alt="avatar" onError={() => setExiste(false)} />
                </IonAvatar>
              ) : (
                <IonIcon icon={personCircleOutline} size="large" />
              )}
            </IonButton>
          </IonButtons>
          <IonButtons slot="end">
            <IonButton onClick={logout}>Salir</IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">
        <p>{user?.email}</p>

        <IonButton fill="outline" onClick={subirAvatar}>
          <IonIcon slot="start" icon={cameraOutline} />
          Cambiar foto de perfil
        </IonButton>

        <IonInput
          placeholder="Nueva tarea"
          value={titulo}
          onIonInput={(e) => setTitulo(e.detail.value)}
        />
        <IonButton expand="block" onClick={agregar}>
          Agregar tarea
        </IonButton>

        <IonList>
          {tareas.map((t) => (
            <TareaItem key={t.id} tarea={t} onToggle={alternar} onDelete={borrar} />
          ))}
        </IonList>
      </IonContent>
    </IonPage>
  );
}

export default Tareas;