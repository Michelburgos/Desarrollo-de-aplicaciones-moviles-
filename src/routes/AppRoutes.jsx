import { useContext } from "react";
import { IonRouterOutlet } from "@ionic/react";
import { Redirect, Route } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import Login from "../pages/Login";
import Register from "../pages/Register";
import Tareas from "../pages/Tareas";

const AppRoutes = () => {
  const { user, loading } = useContext(AuthContext);

  if (loading) return <p>Cargando...</p>;

  return (
    <IonRouterOutlet>
      <Route exact path="/login">
        <Login />
      </Route>
      <Route exact path="/register">
        <Register />
      </Route>
      <Route exact path="/tareas">
        {user ? <Tareas /> : <Redirect to="/login" />}
      </Route>
      <Route exact path="/">
        <Redirect to="/tareas" />
      </Route>
    </IonRouterOutlet>
  );
};

export default AppRoutes;