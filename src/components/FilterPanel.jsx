import { memo } from "react";
import { SlidersHorizontal, RotateCcw, Search, Star } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import {
  clearFilters,
  selectFilters,
  selectHasActiveFilters,
  setMinimumRating,
  setSearchQuery,
  setSelectedGenre,
  setSelectedYear,
  setSortBy,
} from "../features/filters/filtersSlice";
import { TMDB_GENRES } from "../services/movieApi";

function FilterPanel({
  genres = TMDB_GENRES,
  years = [],
}) {
  const dispatch = useDispatch();
  const {
    searchQuery,
    selectedGenre,
    minimumRating,
    selectedYear,
    sortBy,
  } = useSelector(selectFilters);
  const hasActiveFilters = useSelector(selectHasActiveFilters);

  const genreList = genres.length > 0 ? genres : TMDB_GENRES;

  return (
    <section className="filter-panel" aria-label="Movie filters">
      <div className="filter-panel-header">
        <div className="filter-panel-title">
          <SlidersHorizontal size={18} />
          <h3>Filter &amp; Sort Movies</h3>
        </div>

        <button
          type="button"
          className="clear-filters-btn"
          onClick={() => dispatch(clearFilters())}
          disabled={!hasActiveFilters}
        >
          <RotateCcw size={14} />
          Clear Filters
        </button>
      </div>

      <div className="filter-controls">
        <div className="filter-field filter-search-field">
          <label htmlFor="filter-search">Search</label>
          <div className="filter-input-wrap">
            <Search size={15} />
            <input
              id="filter-search"
              type="text"
              value={searchQuery}
              onChange={(e) => dispatch(setSearchQuery(e.target.value))}
              placeholder="Search by movie title..."
            />
          </div>
        </div>

        <div className="filter-field">
          <label htmlFor="filter-genre">Genre</label>
          <select
            id="filter-genre"
            value={selectedGenre}
            onChange={(e) => dispatch(setSelectedGenre(e.target.value))}
          >
            <option value="">All Genres</option>
            {genreList.map((genre) => (
              <option key={genre.id} value={String(genre.id)}>
                {genre.name}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-field">
          <label htmlFor="filter-year">Release Year</label>
          <select
            id="filter-year"
            value={selectedYear}
            onChange={(e) => dispatch(setSelectedYear(e.target.value))}
          >
            <option value="">All Years</option>
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </div>

        <div className="filter-field">
          <label htmlFor="filter-sort">Sort By</label>
          <select
            id="filter-sort"
            value={sortBy}
            onChange={(e) => dispatch(setSortBy(e.target.value))}
          >
            <option value="default">Default (TMDB)</option>
            <option value="rating_desc">Highest Rated</option>
            <option value="rating_asc">Lowest Rated</option>
            <option value="release_desc">Newest Release</option>
            <option value="release_asc">Oldest Release</option>
            <option value="title_asc">Title (A–Z)</option>
          </select>
        </div>

        <div className="filter-field filter-rating-field">
          <div className="filter-rating-label">
            <label htmlFor="filter-rating">Min Rating</label>
            <span className="filter-rating-value">
              <Star size={12} fill="currentColor" />
              {minimumRating > 0 ? `${Number(minimumRating).toFixed(1)}+` : "Any"}
            </span>
          </div>
          <input
            id="filter-rating"
            type="range"
            min="0"
            max="9"
            step="0.5"
            value={minimumRating}
            onChange={(e) => dispatch(setMinimumRating(Number(e.target.value)))}
          />
        </div>
      </div>
    </section>
  );
}

export default memo(FilterPanel);
