import { useState, useContext } from "react";
import { IonIcon } from "@ionic/react";
import { lockClosed, mail } from "ionicons/icons";
import { AuthContext } from "../context/AuthContext";
import AuthShell from "../components/AuthShell";

function Register() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [ok, setOk] = useState("");
  const [busy, setBusy] = useState(false);
  const { register } = useContext(AuthContext);

  const registrar = async () => {
    setError("");
    setOk("");
    setBusy(true);
    const { error } = await register(email, password);
    setBusy(false);
    if (error) return setError(error.message);
    setOk("Cuenta creada. Si se pide confirmación, revisa tu correo.");
  };

  return (
    <AuthShell modo="registro">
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
      {ok && <div className="notice">{ok}</div>}

      <button className="btn btn-brand btn-block" disabled={busy} onClick={registrar}>
        {busy && <span className="spin" />}
        Crear cuenta
      </button>
    </AuthShell>
  );
}

export default Register;