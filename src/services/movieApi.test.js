import movieAPI, {
  TMDB_GENRES,
  getMovieGenres,
  getPopularMovies,
  getPosterUrl,
  searchMovies,
} from "./movieApi";

describe("movieApi service", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test("getPosterUrl formats TMDB image paths and returns null for missing paths", () => {
    expect(getPosterUrl("/abc123.jpg")).toBe(
      "https://image.tmdb.org/t/p/w500/abc123.jpg"
    );
    expect(getPosterUrl(null)).toBeNull();
    expect(getPosterUrl("")).toBeNull();
  });

  test("getPopularMovies requests /movie/popular with page and optional signal", async () => {
    const payload = { page: 2, results: [{ id: 1, title: "Test" }] };
    const getSpy = jest
      .spyOn(movieAPI, "get")
      .mockResolvedValueOnce({ data: payload });

    const controller = new AbortController();
    const result = await getPopularMovies(2, controller.signal);

    expect(getSpy).toHaveBeenCalledWith("/movie/popular", {
      params: { page: 2 },
      signal: controller.signal,
    });
    expect(result).toEqual(payload);
  });

  test("searchMovies requests /search/movie with query, page, and include_adult=false", async () => {
    const payload = { page: 1, results: [{ id: 10, title: "Inception" }] };
    const getSpy = jest
      .spyOn(movieAPI, "get")
      .mockResolvedValueOnce({ data: payload });

    const result = await searchMovies("Inception", 1);

    expect(getSpy).toHaveBeenCalledWith("/search/movie", {
      params: {
        query: "Inception",
        page: 1,
        include_adult: false,
      },
      signal: undefined,
    });
    expect(result).toEqual(payload);
  });

  test("getMovieGenres returns fetched genres or empty array fallback", async () => {
    const getSpy = jest
      .spyOn(movieAPI, "get")
      .mockResolvedValueOnce({ data: { genres: [{ id: 28, name: "Action" }] } })
      .mockResolvedValueOnce({ data: {} });

    expect(await getMovieGenres()).toEqual([{ id: 28, name: "Action" }]);
    expect(await getMovieGenres()).toEqual([]);
    expect(getSpy).toHaveBeenCalledTimes(2);
    expect(TMDB_GENRES.length).toBeGreaterThan(0);
  });
});
