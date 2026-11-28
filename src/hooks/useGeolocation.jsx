import { useState } from "react";
import { Geolocation } from "@capacitor/geolocation";

export const useGeolocation = () => {
  const [currentPosition, setCurrentPosition] = useState(null);
  const [watchId, setWatchId] = useState(null);
  const [error, setError] = useState(null);

  const getCurrentLocation = async () => {
    try {
      const pos = await Geolocation.getCurrentPosition();
      setCurrentPosition(pos.coords);
      return pos.coords;
    } catch (err) {
      setError(err);
      return null;
    }
  };

  const startTracking = async () => {
    const id = await Geolocation.watchPosition(
      { enableHighAccuracy: true },
      (pos, err) => {
        if (err) {
          setError(err);
          return;
        }
        setCurrentPosition(pos.coords);
      }
    );
    setWatchId(id);
  };

  const stopTracking = async () => {
    if (watchId) {
      await Geolocation.clearWatch({ id: watchId });
      setWatchId(null);
    }
  };

  return {
    currentPosition, error,
    isTracking: watchId !== null,
    getCurrentLocation,
    startTracking, stopTracking,
  };
};