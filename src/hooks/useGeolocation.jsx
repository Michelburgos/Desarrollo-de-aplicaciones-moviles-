import { useState } from "react";
import { Capacitor } from "@capacitor/core";
import { Geolocation } from "@capacitor/geolocation";

export const useGeolocation = () => {
  const [currentPosition, setCurrentPosition] = useState(null);
  const [error, setError] = useState(null);

  const getCurrentLocation = async () => {
    try {
      // En el celular: pedir permiso explícitamente (en el navegador no aplica)
      if (Capacitor.isNativePlatform()) {
        let perm = await Geolocation.checkPermissions();
        if (perm.location !== "granted" && perm.coarseLocation !== "granted") {
          perm = await Geolocation.requestPermissions();
        }
        if (perm.location !== "granted" && perm.coarseLocation !== "granted") {
          throw new Error("Permiso de ubicación denegado");
        }
      }

      const pos = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 15000,
      });
      setCurrentPosition(pos.coords);
      setError(null);
      return pos.coords;
    } catch (err) {
      setError(err);
      return null;
    }
  };

  return { currentPosition, error, getCurrentLocation };
};