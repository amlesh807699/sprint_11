import favoritesReducer, {
  FAVORITES_STORAGE_KEY,
  addFavorite,
  clearFavorites,
  loadFavoritesFromStorage,
  removeFavorite,
  saveFavoritesToStorage,
  selectFavorites,
  selectFavoritesCount,
  selectIsFavorite,
  toggleFavorite,
} from "./favoritesSlice";

const movieA = { id: 1, title: "Movie A" };
const movieB = { id: 2, title: "Movie B" };

describe("favoritesSlice", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test("toggles, adds, removes, and clears favorites", () => {
    let state = { items: [] };

    state = favoritesReducer(state, toggleFavorite(movieA));
    expect(state.items).toEqual([movieA]);

    state = favoritesReducer(state, toggleFavorite(movieA));
    expect(state.items).toEqual([]);

    state = favoritesReducer(state, addFavorite(movieA));
    state = favoritesReducer(state, addFavorite(movieA)); // duplicate ignored
    state = favoritesReducer(state, addFavorite(movieB));
    expect(state.items).toEqual([movieA, movieB]);

    state = favoritesReducer(state, removeFavorite(movieA.id));
    expect(state.items).toEqual([movieB]);

    state = favoritesReducer(state, removeFavorite(movieB));
    expect(state.items).toEqual([]);

    state = favoritesReducer(state, addFavorite(movieA));
    state = favoritesReducer(state, clearFavorites());
    expect(state.items).toEqual([]);
  });

  test("ignores invalid movie payloads", () => {
    const initial = { items: [movieA] };

    expect(favoritesReducer(initial, toggleFavorite(null))).toEqual(initial);
    expect(favoritesReducer(initial, addFavorite({ title: "No ID" }))).toEqual(
      initial
    );
    expect(favoritesReducer(initial, removeFavorite(null))).toEqual(initial);
  });

  test("selectors return expected favorites state", () => {
    const rootState = { favorites: { items: [movieA] } };

    expect(selectFavorites(rootState)).toEqual([movieA]);
    expect(selectFavoritesCount(rootState)).toBe(1);
    expect(selectIsFavorite(1)(rootState)).toBe(true);
    expect(selectIsFavorite(2)(rootState)).toBe(false);
  });

  test("loads and saves favorites safely with localStorage", () => {
    expect(loadFavoritesFromStorage()).toEqual([]);

    localStorage.setItem(FAVORITES_STORAGE_KEY, "{invalid json");
    expect(loadFavoritesFromStorage()).toEqual([]);

    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify({ not: "array" }));
    expect(loadFavoritesFromStorage()).toEqual([]);

    localStorage.setItem(
      FAVORITES_STORAGE_KEY,
      JSON.stringify([movieA, null, { title: "missing id" }, movieB])
    );
    expect(loadFavoritesFromStorage()).toEqual([movieA, movieB]);

    saveFavoritesToStorage([movieA]);
    expect(JSON.parse(localStorage.getItem(FAVORITES_STORAGE_KEY))).toEqual([
      movieA,
    ]);
  });
});
