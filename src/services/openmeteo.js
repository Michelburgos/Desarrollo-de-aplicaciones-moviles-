// Temperatura y humedad actuales del punto
export const getWeather = async (lat, lng) => {
  const response = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m`
  );
  if (!response.ok) throw new Error(`Clima: error ${response.status}`);

  const data = await response.json();
  return {
    temperatura_c: data.current.temperature_2m,
    humedad_pct: data.current.relative_humidity_2m,
  };
};

// Elevación del terreno en metros
export const getElevation = async (lat, lng) => {
  const response = await fetch(
    `https://api.open-meteo.com/v1/elevation?latitude=${lat}&longitude=${lng}`
  );
  if (!response.ok) throw new Error(`Elevación: error ${response.status}`);

  const data = await response.json();
  return data.elevation[0];
};
