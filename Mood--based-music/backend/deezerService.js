// backend/deezerService.js
// Simple Deezer API search for preview_url fallback
// Exports: searchDeezerTrack(title, artist)

const axios = require('axios');

const DEEZER_SEARCH_URL = 'https://api.deezer.com/search';

async function searchDeezerTrack(title, artist) {
  try {
    // Deezer search: q = <artist> <title> or <title>
    let q = '';
    if (artist && title) {
      q = `${artist} ${title}`;
    } else if (title) {
      q = title;
    } else if (artist) {
      q = artist;
    }
    const res = await axios.get(DEEZER_SEARCH_URL, {
      params: { q, limit: 5 },
    });
    const items = res.data.data || [];
    // Normalize return shape: always array of { preview, title, artist }
    return {
      results: items.map(item => ({
        preview: item.preview,
        title: item.title,
        artist: item.artist?.name
      }))
    };
  } catch (err) {
    console.error('Deezer search error:', err.response?.data || err.message);
    return { previewUrl: null };
  }
}

module.exports = { searchDeezerTrack };