import { createSlice } from "@reduxjs/toolkit";

export const THEME_STORAGE_KEY = "cine-stream-theme";
export const DEFAULT_THEME_MODE = "dark";

const getStorage = () => {
  if (typeof window !== "undefined" && window.localStorage) {
    return window.localStorage;
  }
  if (typeof globalThis !== "undefined" && globalThis.localStorage) {
    return globalThis.localStorage;
  }
  return null;
};

export const normalizeThemeMode = (value) =>
  value === "light" ? "light" : DEFAULT_THEME_MODE;

export const loadThemeFromStorage = () => {
  if (typeof document !== "undefined" && document.documentElement?.dataset) {
    const preApplied = document.documentElement.dataset.theme;
    if (preApplied === "light" || preApplied === "dark") {
      return preApplied;
    }
  }

  try {
    const storage = getStorage();
    if (!storage) return DEFAULT_THEME_MODE;

    const saved = storage.getItem(THEME_STORAGE_KEY);
    return normalizeThemeMode(saved);
  } catch {
    return DEFAULT_THEME_MODE;
  }
};

export const saveThemeToStorage = (mode) => {
  try {
    const storage = getStorage();
    if (!storage) return;

    storage.setItem(THEME_STORAGE_KEY, normalizeThemeMode(mode));
  } catch {
    // Ignore storage quota or restricted-context errors
  }
};

export const applyThemeToDocument = (mode) => {
  if (typeof document === "undefined" || !document.documentElement) {
    return;
  }

  const normalized = normalizeThemeMode(mode);
  if (document.documentElement.dataset) {
    document.documentElement.dataset.theme = normalized;
  } else {
    document.documentElement.setAttribute("data-theme", normalized);
  }
  document.documentElement.style.colorScheme = normalized;
};

const initialState = {
  mode: loadThemeFromStorage(),
};

const themeSlice = createSlice({
  name: "theme",
  initialState,
  reducers: {
    toggleTheme: (state) => {
      state.mode = state.mode === "dark" ? "light" : "dark";
    },
    setTheme: (state, action) => {
      state.mode = normalizeThemeMode(action.payload);
    },
  },
});

export const { toggleTheme, setTheme } = themeSlice.actions;

export const selectThemeMode = (state) => state.theme.mode;
export const selectIsDarkTheme = (state) => state.theme.mode === "dark";

export default themeSlice.reducer;
