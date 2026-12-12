import { createSlice } from "@reduxjs/toolkit";

export const initialFiltersState = {
  searchQuery: "",
  selectedGenre: "",
  minimumRating: 0,
  selectedYear: "",
  sortBy: "default",
};

const filtersSlice = createSlice({
  name: "filters",
  initialState: initialFiltersState,
  reducers: {
    setSearchQuery: (state, action) => {
      state.searchQuery = String(action.payload ?? "");
    },
    setSelectedGenre: (state, action) => {
      state.selectedGenre =
        action.payload === null || action.payload === undefined
          ? ""
          : String(action.payload);
    },
    setMinimumRating: (state, action) => {
      const parsed = Number(action.payload);
      if (Number.isNaN(parsed)) {
        state.minimumRating = 0;
        return;
      }
      state.minimumRating = Math.min(10, Math.max(0, parsed));
    },
    setSelectedYear: (state, action) => {
      state.selectedYear =
        action.payload === null || action.payload === undefined
          ? ""
          : String(action.payload).trim();
    },
    setSortBy: (state, action) => {
      state.sortBy = action.payload ? String(action.payload) : "default";
    },
    clearFilters: () => initialFiltersState,
  },
});

export const {
  setSearchQuery,
  setSelectedGenre,
  setMinimumRating,
  setSelectedYear,
  setSortBy,
  clearFilters,
} = filtersSlice.actions;

export const selectFilters = (state) => state.filters;
export const selectSearchQuery = (state) => state.filters.searchQuery;
export const selectSelectedGenre = (state) => state.filters.selectedGenre;
export const selectMinimumRating = (state) => state.filters.minimumRating;
export const selectSelectedYear = (state) => state.filters.selectedYear;
export const selectSortBy = (state) => state.filters.sortBy;

export const selectHasActiveFilters = (state) => {
  const { searchQuery, selectedGenre, minimumRating, selectedYear, sortBy } =
    state.filters;
  return (
    searchQuery.trim() !== "" ||
    selectedGenre !== "" ||
    Number(minimumRating) > 0 ||
    selectedYear !== "" ||
    sortBy !== "default"
  );
};

/**
 * Derive filtered and sorted movies without mutating the source TMDB array.
 * Note: searchQuery is intentionally NOT re-applied here when TMDB /search/movie
 * already handles search filtering server-side.
 */
export const applyMovieFilters = (movies, filters) => {
  if (!Array.isArray(movies)) return [];

  const {
    selectedGenre = "",
    minimumRating = 0,
    selectedYear = "",
    sortBy = "default",
  } = filters || {};

  const genreId = selectedGenre !== "" ? Number(selectedGenre) : null;
  const minRating = Number(minimumRating) || 0;
  const yearFilter = String(selectedYear || "").trim();

  const filtered = movies.filter((movie) => {
    if (!movie || typeof movie !== "object") return false;

    if (genreId !== null && !Number.isNaN(genreId)) {
      const movieGenres = Array.isArray(movie.genre_ids)
        ? movie.genre_ids
        : Array.isArray(movie.genres)
          ? movie.genres.map((g) => g.id)
          : [];
      if (!movieGenres.includes(genreId)) {
        return false;
      }
    }

    if (minRating > 0) {
      const rating = Number(movie.vote_average ?? 0);
      if (rating < minRating) {
        return false;
      }
    }

    if (yearFilter !== "") {
      const releaseDate =
        typeof movie.release_date === "string" ? movie.release_date : "";
      if (!releaseDate.startsWith(yearFilter)) {
        return false;
      }
    }

    return true;
  });

  if (sortBy === "default") {
    return filtered;
  }

  const sorted = [...filtered];

  switch (sortBy) {
    case "rating_desc":
      sorted.sort(
        (a, b) => Number(b.vote_average ?? 0) - Number(a.vote_average ?? 0)
      );
      break;
    case "rating_asc":
      sorted.sort(
        (a, b) => Number(a.vote_average ?? 0) - Number(b.vote_average ?? 0)
      );
      break;
    case "release_desc":
      sorted.sort((a, b) => {
        const dateA = a.release_date || "";
        const dateB = b.release_date || "";
        if (!dateA && !dateB) return 0;
        if (!dateA) return 1;
        if (!dateB) return -1;
        return dateB.localeCompare(dateA);
      });
      break;
    case "release_asc":
      sorted.sort((a, b) => {
        const dateA = a.release_date || "";
        const dateB = b.release_date || "";
        if (!dateA && !dateB) return 0;
        if (!dateA) return 1;
        if (!dateB) return -1;
        return dateA.localeCompare(dateB);
      });
      break;
    case "title_asc":
      sorted.sort((a, b) =>
        String(a.title || "").localeCompare(String(b.title || ""))
      );
      break;
    default:
      break;
  }

  return sorted;
};

export default filtersSlice.reducer;
