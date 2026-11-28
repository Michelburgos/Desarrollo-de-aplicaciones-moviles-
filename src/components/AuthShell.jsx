import { IonContent, IonPage } from "@ionic/react";
import { useNavigate } from "react-router-dom";
import Logo from "./Logo";

const TABS = [
  ["login", "Iniciar sesión", "/login"],
  ["registro", "Crear cuenta", "/register"],
];

const AuthShell = ({ modo, children }) => {
  const navigate = useNavigate();

  return (
    <IonPage>
      <IonContent fullscreen>
        <div className="auth">
          <div className="auth-hero">
            <Logo size={80} />
            <h1 className="brand-title">
              Alerta<span>U</span>
            </h1>
            <p>Tu campus, tu voz, tu alerta</p>
          </div>

          <div className="auth-card">
            <div className="tabs">
              {TABS.map(([m, label, ruta]) => (
                <button
                  key={m}
                  type="button"
                  className={`tab ${modo === m ? "active" : ""}`}
                  onClick={() => navigate(ruta, { replace: true })}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="auth-form">{children}</div>
          </div>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default AuthShell;