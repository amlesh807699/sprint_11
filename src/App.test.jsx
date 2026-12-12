import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "./App";
import { getMovieGenres, getPopularMovies } from "./services/movieApi";
import { renderWithProviders } from "./test/test-utils";

jest.mock("./services/movieApi", () => {
  const actual = jest.requireActual("./services/movieApi");
  return {
    ...actual,
    getMovieGenres: jest.fn(),
    getPopularMovies: jest.fn(),
    searchMovies: jest.fn(),
  };
});

describe("App Navigation and Theme Integration", () => {
  beforeEach(() => {
    localStorage.clear();
    window.history.pushState({}, "", "/");
    getMovieGenres.mockResolvedValue([{ id: 28, name: "Action" }]);
    getPopularMovies.mockResolvedValue({
      page: 1,
      total_pages: 1,
      results: [
        {
          id: 550,
          title: "Fight Club",
          poster_path: "/fc.jpg",
          release_date: "1999-10-15",
          vote_average: 8.4,
          genre_ids: [18],
        },
      ],
    });
  });

  test("navigates between Home and Favorites routes and toggles theme", async () => {
    // Arrange
    const user = userEvent.setup();
    const { store } = renderWithProviders(<App />, { withRouter: false });

    // Assert initial Home route
    expect(
      screen.getByRole("heading", { name: /discover your/i })
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "Fight Club" })
      ).toBeInTheDocument();
    });

    // Act: Favorite the movie, then navigate to Favorites
    await user.click(screen.getByRole("button", { name: "Add favorite" }));
    await user.click(screen.getByRole("link", { name: /my favorites/i }));

    // Assert Favorites route shows the added movie
    expect(
      screen.getByRole("heading", { name: "My Favorites" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Fight Club" })
    ).toBeInTheDocument();

    // Act: Toggle theme while on Favorites
    await user.click(
      screen.getByRole("button", { name: "Switch to light theme" })
    );
    expect(store.getState().theme.mode).toBe("light");
    expect(document.documentElement.dataset.theme).toBe("light");

    // Act: Navigate back Home
    await user.click(screen.getByRole("link", { name: /home/i }));

    // Assert Home route is active again
    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: /discover your/i })
      ).toBeInTheDocument();
    });
  });
});
