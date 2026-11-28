import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

export const useReportes = () => {
  const [reportes, setReportes] = useState([]);

  const cargar = async () => {
    const { data, error } = await supabase
      .from("reportes")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) console.error(error);
    else setReportes(data);
  };

  const crear = async (reporte) => {
    const { data, error } = await supabase
      .from("reportes")
      .insert(reporte)
      .select()
      .single();

    if (!error) setReportes((prev) => [data, ...prev]);
    return { data, error };
  };

  useEffect(() => {
    cargar();
  }, []);

  return { reportes, cargar, crear };
};