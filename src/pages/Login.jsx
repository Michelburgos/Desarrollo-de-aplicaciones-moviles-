import { useState, useContext } from "react";
import { IonIcon } from "@ionic/react";
import { lockClosed, mail } from "ionicons/icons";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import AuthShell from "../components/AuthShell";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const handleLogin = async () => {
    setBusy(true);
    setError("");
    const { error } = await login(email, password);
    setBusy(false);
    if (error) {
      return setError(
        error.message.includes("Invalid login")
          ? "Correo o contraseña incorrectos"
          : error.message
      );
    }
    navigate("/mapa");
  };

  return (
    <AuthShell modo="login">
      <div className="field">
        <label htmlFor="email">Correo institucional</label>
        <div className="input-wrap">
          <IonIcon icon={mail} />
          <input
            id="email"
            className="input"
            type="email"
            placeholder="tu@universidad.edu"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
      </div>

      <div className="field">
        <label htmlFor="password">Contraseña</label>
        <div className="input-wrap">
          <IonIcon icon={lockClosed} />
          <input
            id="password"
            className="input"
            type="password"
            placeholder="Mínimo 6 caracteres"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
      </div>

      {error && (
        <div className="alert">
          <p>{error}</p>
        </div>
      )}

      <button className="btn btn-brand btn-block" disabled={busy} onClick={handleLogin}>
        {busy && <span className="spin" />}
        Entrar
      </button>
    </AuthShell>
  );
}

export default Login;