
import { memo } from "react";
import { Heart, Star, Calendar } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import {
  selectIsFavorite,
  toggleFavorite,
} from "../features/favorites/favoritesSlice";
import { getPosterUrl } from "../services/movieApi";

function MovieCard({ movie }) {
  const dispatch = useDispatch();
  const favorite = useSelector(selectIsFavorite(movie.id));

  const poster = getPosterUrl(movie.poster_path);

  const year = movie.release_date
    ? movie.release_date.slice(0, 4)
    : "N/A";

  return (
    <article className="movie-card">
      <div className="poster-container">
        {poster ? (
          <img
            src={poster}
            alt={`${movie.title} poster`}
            loading="lazy"
          />
        ) : (
          <div className="poster-placeholder">
            <span>NO POSTER</span>
          </div>
        )}

        <button
          className={`favorite-btn ${favorite ? "active" : ""}`}
          onClick={() => dispatch(toggleFavorite(movie))}
          aria-label={
            favorite ? "Remove favorite" : "Add favorite"
          }
        >
          <Heart
            size={20}
            fill={favorite ? "currentColor" : "none"}
          />
        </button>

        <div className="rating-badge">
          <Star size={14} fill="currentColor" />
          {Number(movie.vote_average || 0).toFixed(1)}
        </div>
      </div>

      <div className="movie-info">
        <h3 title={movie.title}>{movie.title}</h3>

        <div className="movie-meta">
          <span>
            <Calendar size={14} />
            {year}
          </span>
          <span>Movie</span>
        </div>
      </div>
    </article>
  );
}

export default memo(MovieCard);
