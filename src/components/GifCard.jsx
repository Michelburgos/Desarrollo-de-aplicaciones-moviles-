const GifCard = ({ gif }) => (
  <div className="gif-card">
    <img src={gif.images.fixed_height.url} alt={gif.title} loading="lazy" />
    <p>{gif.title || "Sin título"}</p>
  </div>
);

export default GifCard;