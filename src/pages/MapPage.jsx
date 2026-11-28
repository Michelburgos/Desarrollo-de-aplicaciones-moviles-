import { useContext } from "react";
import { IonContent, IonPage } from "@ionic/react";
import { AuthContext } from "../context/AuthContext";
import MapView from "../components/MapView";

function MapPage() {
  const { logout } = useContext(AuthContext);

  return (
    <IonPage>
      <IonContent scrollY={false} fullscreen>
        <MapView onLogout={logout} />
      </IonContent>
    </IonPage>
  );
}

export default MapPage;