import { IonIcon } from "@ionic/react";

const Dato = ({ icon, label, value, tone }) => (
  <div className="dato">
    <span className={`dato-ico ${tone}`}>
      <IonIcon icon={icon} />
    </span>
    <b>{value ?? <span className="spin" style={{ color: "var(--muted-foreground)" }} />}</b>
    <small>{label}</small>
  </div>
);

export default Dato;