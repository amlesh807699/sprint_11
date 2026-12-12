import { createSlice } from "@reduxjs/toolkit";

export const FAVORITES_STORAGE_KEY = "cine-stream-favorites";

const getStorage = () => {
  if (typeof window !== "undefined" && window.localStorage) {
    return window.localStorage;
  }
  if (typeof globalThis !== "undefined" && globalThis.localStorage) {
    return globalThis.localStorage;
  }
  return null;
};

export const loadFavoritesFromStorage = () => {
  try {
    const storage = getStorage();
    if (!storage) return [];

    const raw = storage.getItem(FAVORITES_STORAGE_KEY);
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (movie) =>
        movie &&
        typeof movie === "object" &&
        movie.id !== undefined &&
        movie.id !== null
    );
  } catch {
    return [];
  }
};

export const saveFavoritesToStorage = (items) => {
  try {
    const storage = getStorage();
    if (!storage) return;

    storage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota or restricted-context errors
  }
};

const initialState = {
  items: loadFavoritesFromStorage(),
};

const favoritesSlice = createSlice({
  name: "favorites",
  initialState,
  reducers: {
    toggleFavorite: (state, action) => {
      const movie = action.payload;
      if (!movie || movie.id === undefined || movie.id === null) return;

      const existingIndex = state.items.findIndex(
        (item) => item.id === movie.id
      );

      if (existingIndex !== -1) {
        state.items.splice(existingIndex, 1);
      } else {
        state.items.push(movie);
      }
    },
    addFavorite: (state, action) => {
      const movie = action.payload;
      if (!movie || movie.id === undefined || movie.id === null) return;

      const exists = state.items.some((item) => item.id === movie.id);
      if (!exists) {
        state.items.push(movie);
      }
    },
    removeFavorite: (state, action) => {
      const payload = action.payload;
      const movieId =
        payload && typeof payload === "object" ? payload.id : payload;
      if (movieId === undefined || movieId === null) return;

      state.items = state.items.filter((item) => item.id !== movieId);
    },
    clearFavorites: (state) => {
      state.items = [];
    },
  },
});

export const {
  toggleFavorite,
  addFavorite,
  removeFavorite,
  clearFavorites,
} = favoritesSlice.actions;

export const selectFavorites = (state) => state.favorites.items;
export const selectFavoritesCount = (state) => state.favorites.items.length;
export const selectIsFavorite = (movieId) => (state) =>
  state.favorites.items.some((item) => item.id === movieId);

export default favoritesSlice.reducer;
