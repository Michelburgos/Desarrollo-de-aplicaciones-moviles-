import { IonButton, IonCheckbox, IonIcon, IonItem, IonLabel } from "@ionic/react";
import { trashOutline } from "ionicons/icons";

const TareaItem = ({ tarea, onToggle, onDelete }) => (
  <IonItem>
    <IonCheckbox
      slot="start"
      checked={tarea.completada}
      onIonChange={() => onToggle(tarea)}
    />
    <IonLabel
      style={{
        textDecoration: tarea.completada ? "line-through" : "none",
        opacity: tarea.completada ? 0.6 : 1,
      }}
    >
      {tarea.titulo}
    </IonLabel>
    <IonButton slot="end" fill="clear" color="danger" onClick={() => onDelete(tarea.id)}>
      <IonIcon icon={trashOutline} />
    </IonButton>
  </IonItem>
);

export default TareaItem;