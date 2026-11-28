import { useEffect, useState } from "react";
import { searchGifs } from "../services/giphy";

export const useGifs = (busqueda) => {
  const [estado, setEstado] = useState({ data: [], error: null, cargando: false });

  useEffect(() => {
    if (!busqueda.trim()) {
      setEstado({ data: [], error: null, cargando: false });
      return;
    }

    const controller = new AbortController();
    setEstado((s) => ({ ...s, cargando: true, error: null }));

    searchGifs(busqueda, controller.signal)
      .then((data) => setEstado({ data, error: null, cargando: false }))
      .catch((error) => {
        if (error.name === "AbortError") return; // cancelada a propósito
        const mensaje =
          error instanceof TypeError ? "Sin conexión con Giphy" : error.message;
        setEstado({ data: [], error: mensaje, cargando: false });
      });

    return () => controller.abort(); // al cambiar la búsqueda, cancela la anterior
  }, [busqueda]);

  return estado;
};