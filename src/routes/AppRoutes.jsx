import { useContext } from "react";
import { IonRouterOutlet } from "@ionic/react";
import { Navigate, Route } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import Login from "../pages/Login";
import Register from "../pages/Register";
import MapPage from "../pages/MapPage";

const AppRoutes = () => {
  const { user, loading } = useContext(AuthContext);

  if (loading) return <p>Cargando...</p>;

  return (
    <IonRouterOutlet>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/mapa"
        element={user ? <MapPage /> : <Navigate to="/login" replace />}
      />
      <Route path="/" element={<Navigate to="/mapa" replace />} />
    </IonRouterOutlet>
  );
};

export default AppRoutes;