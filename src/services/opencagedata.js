const API_KEY = import.meta.env.VITE_OPENCAGE_KEY;

export const getAddress = async (lat, lng) => {
  const response = await fetch(
    `https://api.opencagedata.com/geocode/v1/json?q=${lat}+${lng}&key=${API_KEY}`
  );
  const data = await response.json();
  return data;
};


export const getNearbyPlaces = async (query, lat, lng) => {
  const q = encodeURIComponent(query);
  const response = await fetch(
    `https://api.opencagedata.com/geocode/v1/json?q=${q}&proximity=${lat},${lng}&limit=5&no_annotations=1&key=${API_KEY}`
  );
  const data = await response.json();
  return data.results ?? [];
};