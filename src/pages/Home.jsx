
import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { Search, Film, LoaderCircle } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";

import MovieGrid from "../components/MovieGrid";
import MoodMatcher from "../components/MoodMatcher";
import FilterPanel from "../components/FilterPanel";

import useDebounce from "../hooks/useDebounce";

import {
  applyMovieFilters,
  clearFilters,
  selectFilters,
  selectHasActiveFilters,
  selectSearchQuery,
  setSearchQuery,
} from "../features/filters/filtersSlice";

import {
  getMovieGenres,
  getPopularMovies,
  searchMovies,
  TMDB_GENRES,
} from "../services/movieApi";

export default function Home() {
  const dispatch = useDispatch();
  const query = useSelector(selectSearchQuery);
  const filters = useSelector(selectFilters);
  const hasActiveFilters = useSelector(selectHasActiveFilters);

  const debouncedQuery = useDebounce(query, 500);

  const [movies, setMovies] = useState([]);
  const [genres, setGenres] = useState(TMDB_GENRES);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [hasMore, setHasMore] = useState(true);

  const pageRef = useRef(1);
  const loadingRef = useRef(false);
  const hasMoreRef = useRef(true);
  const requestIdRef = useRef(0);
  const observerRef = useRef(null);

  useEffect(() => {
    const controller = new AbortController();

    getMovieGenres(controller.signal)
      .then((fetchedGenres) => {
        if (fetchedGenres.length > 0) {
          setGenres(fetchedGenres);
        }
      })
      .catch(() => {
        // Keep TMDB_GENRES fallback when genre fetch fails or aborts
      });

    return () => controller.abort();
  }, []);

  const fetchPage = useCallback(async ({
    page,
    searchTerm,
    replace = false,
  }) => {
    if (!replace && (loadingRef.current || !hasMoreRef.current)) {
      return;
    }

    if (replace) {
      requestIdRef.current += 1;
      loadingRef.current = false;
      pageRef.current = 1;
      hasMoreRef.current = true;
      setHasMore(true);
      setMovies([]);
    }

    const requestId = requestIdRef.current;

    loadingRef.current = true;
    setLoading(true);
    setError("");

    try {
      const data = searchTerm.trim()
        ? await searchMovies(searchTerm, page)
        : await getPopularMovies(page);

      if (requestId !== requestIdRef.current) return;

      const results = data.results || [];

      setMovies((previous) =>
        replace ? results : [...previous, ...results]
      );

      pageRef.current = page;

      const more = page < Math.min(data.total_pages || 1, 500)
        && results.length > 0;

      hasMoreRef.current = more;
      setHasMore(more);

    } catch {
      if (requestId === requestIdRef.current) {
        setError(
          "Unable to load movies. Please check your API token and internet connection."
        );
      }
    } finally {
      if (requestId === requestIdRef.current) {
        loadingRef.current = false;
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    let active = true;

    Promise.resolve().then(() => {
      if (!active) return;
      fetchPage({
        page: 1,
        searchTerm: debouncedQuery,
        replace: true,
      });
    });

    return () => {
      active = false;
      requestIdRef.current += 1;
    };
  }, [debouncedQuery, fetchPage]);

  const loadMore = useCallback(() => {
    if (loadingRef.current || !hasMoreRef.current) return;

    fetchPage({
      page: pageRef.current + 1,
      searchTerm: debouncedQuery,
    });
  }, [debouncedQuery, fetchPage]);

  useEffect(() => {
    const target = observerRef.current;

    if (!target) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          loadMore();
        }
      },
      { rootMargin: "300px" }
    );

    observer.observe(target);

    return () => observer.disconnect();
  }, [loadMore]);

  const handleMoodSuggestion = useCallback(
    (title) => {
      dispatch(setSearchQuery(title));
    },
    [dispatch]
  );

  const availableYears = useMemo(() => {
    const yearSet = new Set();
    const currentYear = new Date().getFullYear();

    for (let year = currentYear; year >= 1985; year -= 1) {
      yearSet.add(String(year));
    }

    movies.forEach((movie) => {
      if (typeof movie.release_date === "string" && movie.release_date.length >= 4) {
        yearSet.add(movie.release_date.slice(0, 4));
      }
    });

    return Array.from(yearSet).sort((a, b) => b.localeCompare(a));
  }, [movies]);

  const filteredMovies = useMemo(
    () => applyMovieFilters(movies, filters),
    [movies, filters]
  );

  return (
    <main>
      <section className="hero">
        <div className="hero-content">
          <span className="hero-label">
            <Film size={15} /> YOUR MOVIE UNIVERSE
          </span>

          <h1>
            Discover Your
            <span> Next Story.</span>
          </h1>

          <p>
            Explore thousands of movies. Find your next
            favorite and build your personal watchlist.
          </p>

          <div className="search-box">
            <Search size={21} />

            <input
              value={query}
              onChange={(e) => dispatch(setSearchQuery(e.target.value))}
              placeholder="Search movies..."
            />

            {query && (
              <button onClick={() => dispatch(setSearchQuery(""))}>
                Clear
              </button>
            )}
          </div>

          <small>
            Search automatically starts 500ms after typing stops.
          </small>
        </div>
      </section>

      <div className="main-content">
        <MoodMatcher
          onMovieSuggestion={handleMoodSuggestion}
        />

        <FilterPanel
          genres={genres}
          years={availableYears}
        />

        <section className="movies-section">
          <div className="section-heading">
            <div>
              <span className="section-eyebrow">
                {debouncedQuery ? "SEARCH RESULTS" : "NOW TRENDING"}
              </span>

              <h2>
                {debouncedQuery
                  ? `Results for "${debouncedQuery}"`
                  : "Popular Movies"}
              </h2>
            </div>

            <span className="movie-count">
              {hasActiveFilters && filteredMovies.length !== movies.length
                ? `${filteredMovies.length} of ${movies.length} movies`
                : `${movies.length} movies loaded`}
            </span>
          </div>

          {error && (
            <div className="error-box">
              {error}
              <button
                onClick={() =>
                  fetchPage({
                    page: 1,
                    searchTerm: debouncedQuery,
                    replace: true,
                  })
                }
              >
                Retry
              </button>
            </div>
          )}

          {filteredMovies.length > 0 && (
            <MovieGrid movies={filteredMovies} />
          )}

          {!loading && !error && movies.length === 0 && (
            <div className="empty-state">
              <Film size={42} />
              <h3>No movies found</h3>
              <p>Try searching for another movie.</p>
            </div>
          )}

          {!loading && !error && movies.length > 0 && filteredMovies.length === 0 && (
            <div className="empty-state">
              <Film size={42} />
              <h3>No movies match your filters</h3>
              <p>Adjust your genre, rating, or release year filters.</p>
              <button
                type="button"
                className="clear-filters-btn"
                onClick={() => dispatch(clearFilters())}
              >
                Clear Filters
              </button>
            </div>
          )}

          <div ref={observerRef} className="scroll-trigger" />

          {loading && (
            <div className="loading-state">
              <LoaderCircle className="spinner" size={30} />
              <p>Discovering movies...</p>
            </div>
          )}

          {!hasMore && movies.length > 0 && (
            <p className="end-message">
              You've reached the end of the results.
            </p>
          )}
        </section>
      </div>
    </main>
  );
}
