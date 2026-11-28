import { useState, useContext } from "react";
import { IonPage, IonContent, IonInput, IonButton, IonText } from "@ionic/react";
import { useHistory } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const history = useHistory();
  const { login } = useContext(AuthContext);

  const handleLogin = async () => {
    const { error } = await login(email, password);
    if (error) return setError(error.message);
    history.push("/tareas");
  };

  return (
    <IonPage>
      <IonContent className="ion-padding">
        <h1>Iniciar sesión</h1>

        <IonInput
          placeholder="Email"
          value={email}
          onIonInput={(e) => setEmail(e.detail.value)}
        />
        <IonInput
          placeholder="Contraseña"
          type="password"
          value={password}
          onIonInput={(e) => setPassword(e.detail.value)}
        />

        {error && (
          <IonText color="danger">
            <p>{error}</p>
          </IonText>
        )}

        <IonButton expand="block" onClick={handleLogin}>
          Ingresar
        </IonButton>
        <IonButton expand="block" fill="clear" routerLink="/register">
          Crear cuenta
        </IonButton>
      </IonContent>
    </IonPage>
  );
}

export default Login;