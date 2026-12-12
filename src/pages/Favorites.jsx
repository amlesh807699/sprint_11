
import { Heart } from "lucide-react";
import { useSelector } from "react-redux";
import MovieGrid from "../components/MovieGrid";
import { selectFavorites } from "../features/favorites/favoritesSlice";

export default function Favorites() {
  const favorites = useSelector(selectFavorites);

  return (
    <main className="favorites-page">
      <div className="section-heading">
        <div>
          <span className="section-eyebrow">YOUR COLLECTION</span>
          <h1>My Favorites</h1>
          <p>Your personally selected movies.</p>
        </div>

        <Heart size={32} />
      </div>

      {favorites.length > 0 ? (
        <MovieGrid movies={favorites} />
      ) : (
        <div className="empty-state">
          <Heart size={45} />
          <h2>Your watchlist is empty</h2>
          <p>Explore movies and add them to your favorites.</p>
        </div>
      )}
    </main>
  );
}
