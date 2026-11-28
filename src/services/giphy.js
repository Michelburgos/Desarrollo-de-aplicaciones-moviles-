const API_KEY = import.meta.env.VITE_GIPHY_KEY;

export const searchGifs = async (busqueda, signal) => {
  const params = new URLSearchParams({
    api_key: API_KEY,
    q: busqueda,
    limit: 25,
    offset: 0,
    rating: "g",
    lang: "en",
  });

  const resp = await fetch(`https://api.giphy.com/v1/gifs/search?${params}`, {
    signal,
  });

  
  if (!resp.ok) {
    throw new Error(`Error ${resp.status}: revisa tu API key`);
  }

  const json = await resp.json();
  return json.data;
};