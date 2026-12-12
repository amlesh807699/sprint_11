import { fireEvent, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import FilterPanel from "./FilterPanel";
import { TMDB_GENRES } from "../services/movieApi";
import { renderWithProviders } from "../test/test-utils";

describe("FilterPanel", () => {
  test("renders all filter controls with default values and disabled Clear button", () => {
    // Arrange & Act
    renderWithProviders(
      <FilterPanel
        genres={[
          { id: 28, name: "Action" },
          { id: 35, name: "Comedy" },
        ]}
        years={["2025", "2024"]}
      />
    );

    // Assert
    expect(
      screen.getByRole("region", { name: "Movie filters" })
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Search")).toHaveValue("");
    expect(screen.getByLabelText("Genre")).toHaveValue("");
    expect(screen.getByLabelText("Release Year")).toHaveValue("");
    expect(screen.getByLabelText("Sort By")).toHaveValue("default");
    expect(screen.getByText("Any")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /clear filters/i })
    ).toBeDisabled();
  });

  test("falls back to TMDB_GENRES when genres prop is empty", () => {
    // Arrange & Act
    renderWithProviders(<FilterPanel genres={[]} years={["2024"]} />);

    // Assert
    TMDB_GENRES.forEach((genre) => {
      expect(
        screen.getByRole("option", { name: genre.name })
      ).toBeInTheDocument();
    });
  });

  test("updates Redux filter state when user types, selects options, and clears filters", async () => {
    // Arrange
    const user = userEvent.setup();
    const { store } = renderWithProviders(
      <FilterPanel
        genres={[
          { id: 28, name: "Action" },
          { id: 18, name: "Drama" },
        ]}
        years={["2025", "2024", "2023"]}
      />
    );

    const searchInput = screen.getByLabelText("Search");
    const genreSelect = screen.getByLabelText("Genre");
    const yearSelect = screen.getByLabelText("Release Year");
    const sortSelect = screen.getByLabelText("Sort By");
    const ratingSlider = screen.getByLabelText("Min Rating");
    const clearBtn = screen.getByRole("button", { name: /clear filters/i });

    // Act
    await user.type(searchInput, "Dune");
    await user.selectOptions(genreSelect, "28");
    await user.selectOptions(yearSelect, "2024");
    await user.selectOptions(sortSelect, "rating_desc");
    fireEvent.change(ratingSlider, { target: { value: "7.5" } });

    // Assert
    expect(searchInput).toHaveValue("Dune");
    expect(screen.getByText("7.5+")).toBeInTheDocument();
    expect(clearBtn).toBeEnabled();
    expect(store.getState().filters).toEqual({
      searchQuery: "Dune",
      selectedGenre: "28",
      minimumRating: 7.5,
      selectedYear: "2024",
      sortBy: "rating_desc",
    });

    // Act: Clear filters
    await user.click(clearBtn);

    // Assert: Filters reset
    expect(searchInput).toHaveValue("");
    expect(genreSelect).toHaveValue("");
    expect(yearSelect).toHaveValue("");
    expect(sortSelect).toHaveValue("default");
    expect(screen.getByText("Any")).toBeInTheDocument();
    expect(clearBtn).toBeDisabled();
  });
});
