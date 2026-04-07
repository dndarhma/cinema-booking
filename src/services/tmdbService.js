const axios = require('axios');

const BASE_URL = process.env.TMDB_BASE_URL || 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = process.env.TMDB_IMAGE_BASE_URL || 'https://image.tmdb.org/t/p/w500';
const API_KEY = process.env.TMDB_API_KEY;

const tmdbClient = axios.create({
  baseURL: BASE_URL,
  params: {
    api_key: API_KEY,
    language: 'id-ID',
  },
  timeout: 10000,
});

function formatMovie(movie) {
  return {
    tmdb_id: movie.id,
    title: movie.title,
    original_title: movie.original_title,
    description: movie.overview,
    genre: movie.genre_ids ? movie.genre_ids.join(',') : '',
    genres: movie.genres ? movie.genres.map((g) => g.name) : [],
    release_date: movie.release_date || null,
    rating: movie.vote_average ? parseFloat(movie.vote_average.toFixed(1)) : null,
    poster_url: movie.poster_path ? `${IMAGE_BASE_URL}${movie.poster_path}` : null,
    backdrop_url: movie.backdrop_path ? `${IMAGE_BASE_URL}${movie.backdrop_path}` : null,
    popularity: movie.popularity || 0,
    adult: movie.adult || false,
  };
}

async function searchMovies(query, page = 1) {
  const response = await tmdbClient.get('/search/movie', {
    params: { query, page },
  });
  return {
    page: response.data.page,
    total_results: response.data.total_results,
    total_pages: response.data.total_pages,
    results: response.data.results.map(formatMovie),
  };
}

async function getNowPlaying(page = 1) {
  const response = await tmdbClient.get('/movie/now_playing', {
    params: { page, region: 'ID' },
  });
  return {
    page: response.data.page,
    total_results: response.data.total_results,
    total_pages: response.data.total_pages,
    dates: response.data.dates,
    results: response.data.results.map(formatMovie),
  };
}

async function getPopularMovies(page = 1) {
  const response = await tmdbClient.get('/movie/popular', {
    params: { page, region: 'ID' },
  });
  return {
    page: response.data.page,
    total_results: response.data.total_results,
    total_pages: response.data.total_pages,
    results: response.data.results.map(formatMovie),
  };
}

async function discoverIndonesianMovies(page = 1, sortBy = 'popularity.desc') {
  const response = await tmdbClient.get('/discover/movie', {
    params: {
      page,
      sort_by: sortBy,
      with_original_language: 'id',
      region: 'ID',
    },
  });
  return {
    page: response.data.page,
    total_results: response.data.total_results,
    total_pages: response.data.total_pages,
    results: response.data.results.map(formatMovie),
  };
}

async function getMovieDetail(tmdbId) {
  const response = await tmdbClient.get(`/movie/${tmdbId}`, {
    params: { append_to_response: 'credits' },
  });
  return formatMovie(response.data);
}

module.exports = { searchMovies, getNowPlaying, getPopularMovies, discoverIndonesianMovies, getMovieDetail };
