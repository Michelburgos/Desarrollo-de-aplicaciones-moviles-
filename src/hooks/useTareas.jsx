import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export const useTareas = () => {
  const [tareas, setTareas] = useState([]);

  const cargar = async () => {
    const { data, error } = await supabase
      .from("tareas")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) console.error(error);
    else setTareas(data);
  };

  const crear = async (titulo) => {
    const { error } = await supabase.from("tareas").insert({ titulo });
    if (error) alert(error.message);
  };

  const alternar = async (tarea) => {
    const { error } = await supabase
      .from("tareas")
      .update({ completada: !tarea.completada })
      .eq("id", tarea.id);
    if (error) alert(error.message);
  };

  const borrar = async (id) => {
    const { error } = await supabase.from("tareas").delete().eq("id", id);
    if (error) alert(error.message);
  };

  useEffect(() => {
    cargar();
  }, []);

  // Lista en vivo: la UI se actualiza con los cambios de la base de datos
  useEffect(() => {
    const canal = supabase
      .channel("cambios-tareas")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "tareas" },
        (payload) => {
          if (payload.eventType === "INSERT")
            setTareas((t) =>
              t.some((x) => x.id === payload.new.id) ? t : [payload.new, ...t]
            );
          if (payload.eventType === "UPDATE")
            setTareas((t) =>
              t.map((x) => (x.id === payload.new.id ? payload.new : x))
            );
          if (payload.eventType === "DELETE")
            setTareas((t) => t.filter((x) => x.id !== payload.old.id));
        }
      )
      .subscribe();

    return () => supabase.removeChannel(canal);
  }, []);

  return { tareas, crear, alternar, borrar };
};