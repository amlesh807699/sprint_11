import themeReducer, {
  DEFAULT_THEME_MODE,
  THEME_STORAGE_KEY,
  applyThemeToDocument,
  loadThemeFromStorage,
  normalizeThemeMode,
  saveThemeToStorage,
  selectIsDarkTheme,
  selectThemeMode,
  setTheme,
  toggleTheme,
} from "./themeSlice";

describe("themeSlice", () => {
  beforeEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.theme;
    document.documentElement.style.colorScheme = "";
  });

  test("toggles and sets normalized theme modes", () => {
    let state = { mode: "dark" };

    state = themeReducer(state, toggleTheme());
    expect(state.mode).toBe("light");
    expect(selectThemeMode({ theme: state })).toBe("light");
    expect(selectIsDarkTheme({ theme: state })).toBe(false);

    state = themeReducer(state, toggleTheme());
    expect(state.mode).toBe("dark");
    expect(selectIsDarkTheme({ theme: state })).toBe(true);

    state = themeReducer(state, setTheme("light"));
    expect(state.mode).toBe("light");

    state = themeReducer(state, setTheme("invalid-mode"));
    expect(state.mode).toBe(DEFAULT_THEME_MODE);
  });

  test("normalizes, loads, saves, and applies theme to document", () => {
    expect(normalizeThemeMode("light")).toBe("light");
    expect(normalizeThemeMode("anything")).toBe("dark");

    localStorage.setItem(THEME_STORAGE_KEY, "light");
    expect(loadThemeFromStorage()).toBe("light");

    document.documentElement.dataset.theme = "dark";
    expect(loadThemeFromStorage()).toBe("dark");

    saveThemeToStorage("light");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");

    applyThemeToDocument("light");
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(document.documentElement.style.colorScheme).toBe("light");
  });
});
