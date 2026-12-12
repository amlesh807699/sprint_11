import filtersReducer, {
  applyMovieFilters,
  clearFilters,
  initialFiltersState,
  selectFilters,
  selectHasActiveFilters,
  selectMinimumRating,
  selectSearchQuery,
  selectSelectedGenre,
  selectSelectedYear,
  selectSortBy,
  setMinimumRating,
  setSearchQuery,
  setSelectedGenre,
  setSelectedYear,
  setSortBy,
} from "./filtersSlice";

describe("filtersSlice", () => {
  test("updates and resets filter fields properly", () => {
    let state = filtersReducer(undefined, { type: "unknown" });
    expect(state).toEqual(initialFiltersState);

    state = filtersReducer(state, setSearchQuery("Matrix"));
    state = filtersReducer(state, setSelectedGenre(28));
    state = filtersReducer(state, setMinimumRating(12)); // clamped to 10
    expect(state.minimumRating).toBe(10);

    state = filtersReducer(state, setMinimumRating("not-a-number"));
    expect(state.minimumRating).toBe(0);

    state = filtersReducer(state, setMinimumRating(7.5));
    state = filtersReducer(state, setSelectedYear(" 2022 "));
    state = filtersReducer(state, setSortBy("rating_desc"));

    const rootState = { filters: state };
    expect(selectFilters(rootState)).toEqual(state);
    expect(selectSearchQuery(rootState)).toBe("Matrix");
    expect(selectSelectedGenre(rootState)).toBe("28");
    expect(selectMinimumRating(rootState)).toBe(7.5);
    expect(selectSelectedYear(rootState)).toBe("2022");
    expect(selectSortBy(rootState)).toBe("rating_desc");
    expect(selectHasActiveFilters(rootState)).toBe(true);

    state = filtersReducer(state, clearFilters());
    expect(state).toEqual(initialFiltersState);
    expect(selectHasActiveFilters({ filters: state })).toBe(false);
  });

  test("applyMovieFilters filters by genre, rating, year and sorts results", () => {
    const movies = [
      {
        id: 1,
        title: "Zulu",
        genre_ids: [28],
        vote_average: 7.2,
        release_date: "2020-05-01",
      },
      {
        id: 2,
        title: "Alpha",
        genres: [{ id: 28 }, { id: 18 }],
        vote_average: 8.8,
        release_date: "2023-01-15",
      },
      {
        id: 3,
        title: "Beta",
        genre_ids: [35],
        vote_average: 5.5,
        release_date: "",
      },
    ];

    expect(applyMovieFilters(null, initialFiltersState)).toEqual([]);

    expect(
      applyMovieFilters(movies, {
        ...initialFiltersState,
        selectedGenre: "28",
        minimumRating: 8,
        selectedYear: "2023",
      }).map((m) => m.id)
    ).toEqual([2]);

    expect(
      applyMovieFilters(movies, {
        ...initialFiltersState,
        sortBy: "rating_desc",
      }).map((m) => m.id)
    ).toEqual([2, 1, 3]);

    expect(
      applyMovieFilters(movies, {
        ...initialFiltersState,
        sortBy: "rating_asc",
      }).map((m) => m.id)
    ).toEqual([3, 1, 2]);

    expect(
      applyMovieFilters(movies, {
        ...initialFiltersState,
        sortBy: "release_desc",
      }).map((m) => m.id)
    ).toEqual([2, 1, 3]);

    expect(
      applyMovieFilters(movies, {
        ...initialFiltersState,
        sortBy: "release_asc",
      }).map((m) => m.id)
    ).toEqual([1, 2, 3]);

    expect(
      applyMovieFilters(movies, {
        ...initialFiltersState,
        sortBy: "title_asc",
      }).map((m) => m.title)
    ).toEqual(["Alpha", "Beta", "Zulu"]);
  });
});
