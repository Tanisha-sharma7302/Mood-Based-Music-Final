// backend/spotifyService.js
// Spotify API integration using Client Credentials flow
// Reads credentials from .env: SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET
// Exports: getToken(), searchTrack(title, artist)

const axios = require('axios');
const qs = require('querystring');
require('dotenv').config();

const SPOTIFY_TOKEN_URL = 'https://accounts.spotify.com/api/token';
const SPOTIFY_SEARCH_URL = 'https://api.spotify.com/v1/search';

const clientId = process.env.SPOTIFY_CLIENT_ID;
const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;

let cachedToken = null;
let tokenExpiresAt = 0;

async function getToken() {
  const now = Date.now();
  if (cachedToken && now < tokenExpiresAt - 60000) {
    return cachedToken;
  }
  try {
    const response = await axios.post(
      SPOTIFY_TOKEN_URL,
      qs.stringify({ grant_type: 'client_credentials' }),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Authorization:
            'Basic ' + Buffer.from(clientId + ':' + clientSecret).toString('base64'),
        },
      }
    );
    cachedToken = response.data.access_token;
    tokenExpiresAt = now + response.data.expires_in * 1000;
    return cachedToken;
  } catch (err) {
    console.error('Spotify token error:', err.response?.data || err.message);
    return null;
  }
}

async function searchTrack(title, artist) {
  const token = await getToken();
  if (!token) return { previewUrl: null, spotifyUrl: null, image: null };
  try {
    let q;
    if (!artist) {
      q = `track:${title}`;
    } else {
      q = `track:${title} artist:${artist}`;
    }
    const res = await axios.get(SPOTIFY_SEARCH_URL, {
      headers: { Authorization: `Bearer ${token}` },
      params: { q, type: 'track', limit: 10 },
    });
    const items = res.data.tracks.items || [];
    const item = items.find(t => t.preview_url) || items[0];
    if (!item) return { previewUrl: null, spotifyUrl: null, image: null };
    return {
      previewUrl: item.preview_url,
      spotifyUrl: item.external_urls?.spotify || null,
      image: item.album?.images?.[0]?.url || null,
    };
  } catch (err) {
    console.error('Spotify search error:', err.response?.data || err.message);
    return { previewUrl: null, spotifyUrl: null, image: null };
  }
}

module.exports = { getToken, searchTrack };