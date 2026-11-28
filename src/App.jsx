import { IonApp, IonRouterOutlet, setupIonicReact } from "@ionic/react";
import { IonReactRouter } from "@ionic/react-router";
import { Route, Navigate } from "react-router-dom";

/* Core CSS required for Ionic components to work properly */
import "@ionic/react/css/core.css";

/* Basic CSS for apps built with Ionic */
import "@ionic/react/css/normalize.css";
import "@ionic/react/css/structure.css";
import "@ionic/react/css/typography.css";

/* Optional CSS utils that can be commented out */
import "@ionic/react/css/padding.css";
import "@ionic/react/css/float-elements.css";
import "@ionic/react/css/text-alignment.css";
import "@ionic/react/css/text-transformation.css";
import "@ionic/react/css/flex-utils.css";
import "@ionic/react/css/display.css";

/* Theme variables */
import "./theme/variables.css";

import { IonApp, IonIcon, IonLabel, IonRouterOutlet, IonTabBar, IonTabButton, IonTabs, setupIonicReact } from "@ionic/react";
import { cameraOutline, mapOutline, timeOutline } from "ionicons/icons";
import { Redirect, Route } from "react-router-dom";
import MapPage from "./pages/MapPage";
import HistoryPage from "./pages/HistoryPage";
import PhotoPage from "./pages/PhotoPage";


setupIonicReact();

const App = () => (
  <IonApp>
    <IonReactRouter>
      <IonTabs>
        <IonRouterOutlet>
          <Route exact path="/mapa">
            <MapPage />
          </Route>
          <Route exact path="/historial">
            <HistoryPage />
          </Route>
          <Route exact path="/foto">
            <PhotoPage />
          </Route>
          <Route exact path="/">
            <Redirect to="/mapa" />
          </Route>
        </IonRouterOutlet>

        <IonTabBar slot="bottom">
          <IonTabButton tab="mapa" href="/mapa">
            <IonIcon icon={mapOutline} />
            <IonLabel>Mapa</IonLabel>
          </IonTabButton>
          <IonTabButton tab="historial" href="/historial">
            <IonIcon icon={timeOutline} />
            <IonLabel>Historial</IonLabel>
          </IonTabButton>
          <IonTabButton tab="foto" href="/foto">
            <IonIcon icon={cameraOutline} />
            <IonLabel>Foto</IonLabel>
          </IonTabButton>
        </IonTabBar>
      </IonTabs>
    </IonReactRouter>
  </IonApp>
);

export default App;