import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Navbar from "./Navbar";
import { THEME_STORAGE_KEY } from "../features/theme/themeSlice";
import { renderWithProviders } from "../test/test-utils";

describe("Navbar", () => {
  beforeEach(() => {
    localStorage.clear();
    delete document.documentElement.dataset.theme;
    document.documentElement.style.colorScheme = "";
  });

  test("renders brand title, navigation links, and default dark theme toggle", () => {
    // Arrange & Act
    renderWithProviders(<Navbar />);

    // Assert
    expect(
      screen.getByRole("link", { name: /cine\s*stream/i })
    ).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: /home/i })).toHaveAttribute(
      "href",
      "/"
    );
    expect(screen.getByRole("link", { name: /my favorites/i })).toHaveAttribute(
      "href",
      "/favorites"
    );

    const themeBtn = screen.getByRole("button", {
      name: "Switch to light theme",
    });
    expect(themeBtn).toHaveTextContent("Light");
    expect(document.documentElement.dataset.theme).toBe("dark");
  });

  test("toggles between dark and light themes and updates DOM and localStorage", async () => {
    // Arrange
    const user = userEvent.setup();
    const { store } = renderWithProviders(<Navbar />);

    const themeBtn = screen.getByRole("button", {
      name: "Switch to light theme",
    });

    // Act: Switch to light theme
    await user.click(themeBtn);

    // Assert: Light theme active
    expect(store.getState().theme.mode).toBe("light");
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(document.documentElement.style.colorScheme).toBe("light");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("light");
    expect(
      screen.getByRole("button", { name: "Switch to dark theme" })
    ).toHaveTextContent("Dark");

    // Act: Switch back to dark theme
    await user.click(
      screen.getByRole("button", { name: "Switch to dark theme" })
    );

    // Assert: Dark theme restored
    expect(store.getState().theme.mode).toBe("dark");
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
  });
});
