import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Home from "./Home";
import {
  getMovieGenres,
  getPopularMovies,
  searchMovies,
} from "../services/movieApi";
import { renderWithProviders } from "../test/test-utils";

jest.mock("../services/movieApi", () => {
  const actual = jest.requireActual("../services/movieApi");
  return {
    ...actual,
    getMovieGenres: jest.fn(),
    getPopularMovies: jest.fn(),
    searchMovies: jest.fn(),
  };
});

const popularPage1 = [
  {
    id: 1,
    title: "Dune: Part Two",
    poster_path: "/dune2.jpg",
    release_date: "2024-02-27",
    vote_average: 8.3,
    genre_ids: [878, 12],
  },
  {
    id: 2,
    title: "The Batman",
    poster_path: "/batman.jpg",
    release_date: "2022-03-01",
    vote_average: 7.7,
    genre_ids: [80, 28],
  },
];

const popularPage2 = [
  {
    id: 3,
    title: "Oppenheimer",
    poster_path: "/oppenheimer.jpg",
    release_date: "2023-07-19",
    vote_average: 8.1,
    genre_ids: [18, 36],
  },
];

describe("Home Page", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    localStorage.clear();
    global.fetch = jest.fn();
    getMovieGenres.mockResolvedValue([
      { id: 28, name: "Action" },
      { id: 878, name: "Science Fiction" },
      { id: 18, name: "Drama" },
    ]);
    getPopularMovies.mockResolvedValue({
      page: 1,
      total_pages: 1,
      results: popularPage1,
    });
    searchMovies.mockResolvedValue({
      page: 1,
      total_pages: 1,
      results: [],
    });
  });

  afterEach(() => {
    global.fetch = originalFetch;
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  test("shows loading state and renders popular movies on successful TMDB fetch", async () => {
    // Arrange
    let resolvePopular;
    getPopularMovies.mockReturnValueOnce(
      new Promise((resolve) => {
        resolvePopular = resolve;
      })
    );

    renderWithProviders(<Home />);

    // Assert: loading indicator appears while request is pending
    expect(
      await screen.findByText("Discovering movies...")
    ).toBeInTheDocument();

    // Act: resolve popular movies
    await act(async () => {
      resolvePopular({
        page: 1,
        total_pages: 1,
        results: popularPage1,
      });
    });

    // Assert: movies and count displayed
    expect(
      await screen.findByRole("heading", { name: "Dune: Part Two" })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "The Batman" })
    ).toBeInTheDocument();
    expect(screen.getByText("2 movies loaded")).toBeInTheDocument();
    expect(screen.getByText("Popular Movies")).toBeInTheDocument();
    expect(
      screen.getByText("You've reached the end of the results.")
    ).toBeInTheDocument();
  });

  test("renders empty state when TMDB returns no movies", async () => {
    // Arrange
    getPopularMovies.mockResolvedValueOnce({
      page: 1,
      total_pages: 1,
      results: [],
    });

    // Act
    renderWithProviders(<Home />);

    // Assert
    expect(
      await screen.findByRole("heading", { name: "No movies found" })
    ).toBeInTheDocument();
    expect(
      screen.getByText("Try searching for another movie.")
    ).toBeInTheDocument();
    expect(screen.getByText("0 movies loaded")).toBeInTheDocument();
  });

  test("renders error box when API fails and recovers when Retry is clicked", async () => {
    // Arrange
    const user = userEvent.setup();
    getPopularMovies
      .mockRejectedValueOnce(new Error("TMDB network failure"))
      .mockResolvedValueOnce({
        page: 1,
        total_pages: 1,
        results: popularPage1,
      });

    renderWithProviders(<Home />);

    // Assert error UI
    expect(
      await screen.findByText(/unable to load movies/i)
    ).toBeInTheDocument();

    // Act: click Retry
    await user.click(screen.getByRole("button", { name: "Retry" }));

    // Assert recovery
    expect(
      await screen.findByRole("heading", { name: "Dune: Part Two" })
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/unable to load movies/i)
    ).not.toBeInTheDocument();
  });

  test("debounces search input by 500ms, calls searchMovies, and clears search", async () => {
    // Arrange
    jest.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

    searchMovies.mockResolvedValue({
      page: 1,
      total_pages: 1,
      results: [
        {
          id: 27205,
          title: "Inception",
          poster_path: "/inception.jpg",
          release_date: "2010-07-16",
          vote_average: 8.4,
          genre_ids: [28, 878],
        },
      ],
    });

    renderWithProviders(<Home />);

    await act(async () => {
      await Promise.resolve();
    });
    expect(
      await screen.findByRole("heading", { name: "Dune: Part Two" })
    ).toBeInTheDocument();

    // Act: type into hero search input
    const searchInput = screen.getByPlaceholderText("Search movies...");
    await user.type(searchInput, "Inception");
    expect(searchInput).toHaveValue("Inception");

    // Before 500ms expires, searchMovies should not be called yet
    act(() => {
      jest.advanceTimersByTime(400);
    });
    expect(searchMovies).not.toHaveBeenCalled();

    // Advance remaining 100ms
    await act(async () => {
      jest.advanceTimersByTime(100);
      await Promise.resolve();
    });

    // Assert: searchMovies called and results rendered
    await waitFor(() => {
      expect(searchMovies).toHaveBeenCalledWith("Inception", 1);
    });
    expect(
      await screen.findByRole("heading", { name: 'Results for "Inception"' })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Inception" })
    ).toBeInTheDocument();

    // Act: click Clear button in search box
    await user.click(screen.getByRole("button", { name: "Clear" }));
    expect(searchInput).toHaveValue("");

    await act(async () => {
      jest.advanceTimersByTime(500);
      await Promise.resolve();
    });

    expect(
      await screen.findByRole("heading", { name: "Popular Movies" })
    ).toBeInTheDocument();
  });

  test("filters loaded movies and allows clearing filters from empty filter state", async () => {
    // Arrange
    const user = userEvent.setup();
    renderWithProviders(<Home />);

    expect(
      await screen.findByRole("heading", { name: "Dune: Part Two" })
    ).toBeInTheDocument();

    // Act: filter by Drama (none of popularPage1 have genre 18)
    await user.selectOptions(screen.getByLabelText("Genre"), "18");

    // Assert: empty filtered state
    expect(
      screen.getByRole("heading", { name: "No movies match your filters" })
    ).toBeInTheDocument();
    expect(screen.getByText("0 of 2 movies")).toBeInTheDocument();

    // Act: click Clear Filters button inside empty state
    const clearButtons = screen.getAllByRole("button", {
      name: /clear filters/i,
    });
    await user.click(clearButtons[clearButtons.length - 1]);

    // Assert: movies restored
    expect(
      screen.getByRole("heading", { name: "Dune: Part Two" })
    ).toBeInTheDocument();
    expect(screen.getByText("2 movies loaded")).toBeInTheDocument();
  });

  test("integrates AI Mood Matcher suggestion into movie search", async () => {
    // Arrange
    jest.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true, title: "Interstellar" }),
    });
    searchMovies.mockResolvedValueOnce({
      page: 1,
      total_pages: 1,
      results: [
        {
          id: 157336,
          title: "Interstellar",
          poster_path: "/interstellar.jpg",
          release_date: "2014-11-05",
          vote_average: 8.4,
          genre_ids: [878, 18],
        },
      ],
    });

    renderWithProviders(<Home />);
    await act(async () => {
      await Promise.resolve();
    });

    // Act: submit mood in MoodMatcher
    await user.type(
      screen.getByPlaceholderText("I'm feeling sad but want an action movie..."),
      "epic space adventure"
    );
    await user.click(screen.getByRole("button", { name: "Find My Movie" }));

    await waitFor(() => {
      expect(screen.getByPlaceholderText("Search movies...")).toHaveValue(
        "Interstellar"
      );
    });

    await act(async () => {
      jest.advanceTimersByTime(500);
      await Promise.resolve();
    });

    // Assert
    await waitFor(() => {
      expect(searchMovies).toHaveBeenCalledWith("Interstellar", 1);
    });
    expect(
      await screen.findByRole("heading", { name: "Interstellar" })
    ).toBeInTheDocument();
  });

  test("loads next page when IntersectionObserver triggers", async () => {
    // Arrange
    getPopularMovies
      .mockResolvedValueOnce({
        page: 1,
        total_pages: 2,
        results: popularPage1,
      })
      .mockResolvedValueOnce({
        page: 2,
        total_pages: 2,
        results: popularPage2,
      });

    renderWithProviders(<Home />);

    expect(
      await screen.findByRole("heading", { name: "Dune: Part Two" })
    ).toBeInTheDocument();

    // Act: trigger IntersectionObserver callback
    await act(async () => {
      global.IntersectionObserver.triggerIntersect(true);
    });

    // Assert: page 2 loaded and appended
    await waitFor(() => {
      expect(getPopularMovies).toHaveBeenCalledWith(2);
    });
    expect(
      await screen.findByRole("heading", { name: "Oppenheimer" })
    ).toBeInTheDocument();
    expect(screen.getByText("3 movies loaded")).toBeInTheDocument();
    expect(
      screen.getByText("You've reached the end of the results.")
    ).toBeInTheDocument();
  });
});
