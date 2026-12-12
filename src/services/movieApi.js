
import axios from "axios";

const movieAPI = axios.create({
  baseURL: "https://api.themoviedb.org/3",
  headers: {
    Authorization: `Bearer ${import.meta.env.VITE_TMDB_ACCESS_TOKEN}`,
    accept: "application/json",
  },
});

// Fetch popular movies
export const getPopularMovies = async (page = 1, signal) => {
  const { data } = await movieAPI.get("/movie/popular", {
    params: { page },
    signal,
  });

  return data;
};

// Search movies
export const searchMovies = async (query, page = 1, signal) => {
  const { data } = await movieAPI.get("/search/movie", {
    params: {
      query,
      page,
      include_adult: false,
    },
    signal,
  });

  return data;
};

export const TMDB_GENRES = [
  { id: 28, name: "Action" },
  { id: 12, name: "Adventure" },
  { id: 16, name: "Animation" },
  { id: 35, name: "Comedy" },
  { id: 80, name: "Crime" },
  { id: 99, name: "Documentary" },
  { id: 18, name: "Drama" },
  { id: 10751, name: "Family" },
  { id: 14, name: "Fantasy" },
  { id: 36, name: "History" },
  { id: 27, name: "Horror" },
  { id: 10402, name: "Music" },
  { id: 9648, name: "Mystery" },
  { id: 10749, name: "Romance" },
  { id: 878, name: "Science Fiction" },
  { id: 10770, name: "TV Movie" },
  { id: 53, name: "Thriller" },
  { id: 10752, name: "War" },
  { id: 37, name: "Western" },
];

// Fetch official TMDB movie genres
export const getMovieGenres = async (signal) => {
  const { data } = await movieAPI.get("/genre/movie/list", {
    signal,
  });

  return data.genres || [];
};

// Generate movie poster URL
export const getPosterUrl = (path) => {
  return path
    ? `https://image.tmdb.org/t/p/w500${path}`
    : null;
};

export default movieAPI;
