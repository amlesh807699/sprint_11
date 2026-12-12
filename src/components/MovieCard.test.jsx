import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import MovieCard from "./MovieCard";
import { FAVORITES_STORAGE_KEY } from "../features/favorites/favoritesSlice";
import { renderWithProviders } from "../test/test-utils";

const sampleMovie = {
  id: 27205,
  title: "Inception",
  poster_path: "/qmDpIHrmpJINaRKAfWQfftjCdyi.jpg",
  release_date: "2010-07-16",
  vote_average: 8.367,
  genre_ids: [28, 878],
};

describe("MovieCard", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test("renders movie title, release year, rating, and poster image", () => {
    // Arrange & Act
    renderWithProviders(<MovieCard movie={sampleMovie} />);

    // Assert
    expect(screen.getByRole("heading", { name: "Inception" })).toBeInTheDocument();
    expect(screen.getByText("2010")).toBeInTheDocument();
    expect(screen.getByText("8.4")).toBeInTheDocument();
    expect(screen.getByText("Movie")).toBeInTheDocument();

    const poster = screen.getByRole("img", { name: "Inception poster" });
    expect(poster).toHaveAttribute(
      "src",
      "https://image.tmdb.org/t/p/w500/qmDpIHrmpJINaRKAfWQfftjCdyi.jpg"
    );
  });

  test("renders poster placeholder and fallback metadata when fields are missing", () => {
    // Arrange
    const incompleteMovie = {
      id: 999,
      title: "Untitled Film",
      poster_path: null,
      release_date: "",
      vote_average: null,
    };

    // Act
    renderWithProviders(<MovieCard movie={incompleteMovie} />);

    // Assert
    expect(screen.getByText("NO POSTER")).toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.getByText("N/A")).toBeInTheDocument();
    expect(screen.getByText("0.0")).toBeInTheDocument();
  });

  test("displays active favorite state when movie is already in favorites", () => {
    // Arrange & Act
    renderWithProviders(<MovieCard movie={sampleMovie} />, {
      preloadedState: {
        favorites: { items: [sampleMovie] },
      },
    });

    // Assert
    const favButton = screen.getByRole("button", { name: "Remove favorite" });
    expect(favButton).toHaveClass("active");
  });

  test("toggles favorite state in Redux store, UI, and localStorage when clicked", async () => {
    // Arrange
    const user = userEvent.setup();
    const { store } = renderWithProviders(<MovieCard movie={sampleMovie} />);

    const addBtn = screen.getByRole("button", { name: "Add favorite" });
    expect(addBtn).not.toHaveClass("active");
    expect(store.getState().favorites.items).toHaveLength(0);

    // Act: Add to favorites
    await user.click(addBtn);

    // Assert: Added
    const removeBtn = screen.getByRole("button", { name: "Remove favorite" });
    expect(removeBtn).toHaveClass("active");
    expect(store.getState().favorites.items).toEqual([sampleMovie]);
    expect(JSON.parse(localStorage.getItem(FAVORITES_STORAGE_KEY))).toEqual([
      sampleMovie,
    ]);

    // Act: Remove from favorites
    await user.click(removeBtn);

    // Assert: Removed
    expect(
      screen.getByRole("button", { name: "Add favorite" })
    ).not.toHaveClass("active");
    expect(store.getState().favorites.items).toHaveLength(0);
    expect(JSON.parse(localStorage.getItem(FAVORITES_STORAGE_KEY))).toEqual([]);
  });
});
