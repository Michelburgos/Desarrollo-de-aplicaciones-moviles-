import { useState, useContext } from "react";
import { IonPage, IonContent, IonInput, IonButton } from "@ionic/react";
import { AuthContext } from "../context/AuthContext";

function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const { register } = useContext(AuthContext);

  const registrar = async () => {
    const { error } = await register(email, password);
    if (error) return alert(error.message);
    alert("Cuenta creada. Si se pide confirmación, revisa tu correo.");
  };

  return (
    <IonPage>
      <IonContent className="ion-padding">
        <h1>Crear cuenta</h1>

        <IonInput
          placeholder="Email"
          value={email}
          onIonInput={(e) => setEmail(e.detail.value)}
        />
        <IonInput
          placeholder="Contraseña (mín. 6)"
          type="password"
          value={password}
          onIonInput={(e) => setPassword(e.detail.value)}
        />

        <IonButton expand="block" onClick={registrar}>
          Registrarme
        </IonButton>
        <IonButton expand="block" fill="clear" routerLink="/login">
          Ya tengo cuenta
        </IonButton>
      </IonContent>
    </IonPage>
  );
}

export default Register;