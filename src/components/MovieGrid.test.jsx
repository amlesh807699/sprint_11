import { screen } from "@testing-library/react";
import MovieGrid from "./MovieGrid";
import { renderWithProviders } from "../test/test-utils";

const mockMovies = [
  {
    id: 1,
    title: "Interstellar",
    poster_path: "/interstellar.jpg",
    release_date: "2014-11-05",
    vote_average: 8.4,
  },
  {
    id: 2,
    title: "The Dark Knight",
    poster_path: null,
    release_date: "2008-07-16",
    vote_average: 8.5,
  },
];

describe("MovieGrid", () => {
  test("renders all movies passed via props", () => {
    // Arrange & Act
    renderWithProviders(<MovieGrid movies={mockMovies} />);

    // Assert
    expect(
      screen.getByRole("heading", { name: "Interstellar" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "The Dark Knight" })
    ).toBeInTheDocument();
    expect(screen.getAllByRole("article")).toHaveLength(2);
  });

  test("renders an empty grid without crashing when movies array is empty", () => {
    // Arrange & Act
    const { container } = renderWithProviders(<MovieGrid movies={[]} />);

    // Assert
    const grid = container.querySelector(".movie-grid");
    expect(grid).toBeInTheDocument();
    expect(grid).toBeEmptyDOMElement();
  });
});
