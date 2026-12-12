import { configureStore } from "@reduxjs/toolkit";
import favoritesReducer, {
  saveFavoritesToStorage,
} from "../features/favorites/favoritesSlice.js";
import filtersReducer from "../features/filters/filtersSlice.js";
import themeReducer, {
  applyThemeToDocument,
  saveThemeToStorage,
} from "../features/theme/themeSlice.js";

export const createAppStore = (preloadedState) => {
  const appStore = configureStore({
    reducer: {
      favorites: favoritesReducer,
      filters: filtersReducer,
      theme: themeReducer,
    },
    preloadedState,
    devTools: import.meta.env?.DEV ?? true,
  });

  let previousFavorites = appStore.getState().favorites.items;
  let previousThemeMode = appStore.getState().theme.mode;

  applyThemeToDocument(previousThemeMode);

  appStore.subscribe(() => {
    const state = appStore.getState();

    const currentFavorites = state.favorites.items;
    if (currentFavorites !== previousFavorites) {
      previousFavorites = currentFavorites;
      saveFavoritesToStorage(currentFavorites);
    }

    const currentThemeMode = state.theme.mode;
    if (currentThemeMode !== previousThemeMode) {
      previousThemeMode = currentThemeMode;
      saveThemeToStorage(currentThemeMode);
      applyThemeToDocument(currentThemeMode);
    }
  });

  return appStore;
};

export const store = createAppStore();
