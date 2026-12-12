import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Favorites from "./Favorites";
import { FAVORITES_STORAGE_KEY } from "../features/favorites/favoritesSlice";
import { renderWithProviders } from "../test/test-utils";

const favoriteMovies = [
  {
    id: 101,
    title: "Arrival",
    poster_path: "/arrival.jpg",
    release_date: "2016-11-11",
    vote_average: 7.9,
  },
  {
    id: 102,
    title: "Blade Runner 2049",
    poster_path: "/br2049.jpg",
    release_date: "2017-10-06",
    vote_average: 8.0,
  },
];

describe("Favorites Page", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test("renders empty watchlist state when there are no favorites", () => {
    // Arrange & Act
    renderWithProviders(<Favorites />, {
      preloadedState: {
        favorites: { items: [] },
      },
    });

    // Assert
    expect(
      screen.getByRole("heading", { name: "My Favorites" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Your watchlist is empty" })
    ).toBeInTheDocument();
    expect(
      screen.getByText("Explore movies and add them to your favorites.")
    ).toBeInTheDocument();
  });

  test("renders favorite movies and removes a movie when its favorite button is clicked", async () => {
    // Arrange
    const user = userEvent.setup();
    const { store } = renderWithProviders(<Favorites />, {
      preloadedState: {
        favorites: { items: favoriteMovies },
      },
    });

    expect(screen.getByRole("heading", { name: "Arrival" })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Blade Runner 2049" })
    ).toBeInTheDocument();

    // Act: Remove first favorite movie
    const removeButtons = screen.getAllByRole("button", {
      name: "Remove favorite",
    });
    await user.click(removeButtons[0]);

    // Assert
    expect(
      screen.queryByRole("heading", { name: "Arrival" })
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Blade Runner 2049" })
    ).toBeInTheDocument();
    expect(store.getState().favorites.items).toHaveLength(1);
    expect(JSON.parse(localStorage.getItem(FAVORITES_STORAGE_KEY))).toHaveLength(
      1
    );

    // Act: Remove remaining favorite movie
    await user.click(screen.getByRole("button", { name: "Remove favorite" }));

    // Assert: Empty state is displayed
    expect(
      screen.getByRole("heading", { name: "Your watchlist is empty" })
    ).toBeInTheDocument();
    expect(store.getState().favorites.items).toEqual([]);
  });
});
