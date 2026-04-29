// Minimal recommend route for backend
const express = require('express');
const router = express.Router();
const { recommendPython } = require('../pythonBridge');
const { searchTrack } = require('../spotifyService');
const { searchDeezerTrack } = require('../deezerService');

// In-memory cache for Spotify lookups (title+artist -> result)
const spotifyCache = new Map();

// POST /api/recommend
router.post('/', async (req, res) => {
  const { mood, limit = 10 } = req.body;
  console.log('Received recommend request:', req.body);
  try {
    let minPlayable = Math.max(5, Math.min(10, limit));
    let page = 1;
    let playableTracks = [];
    let seen = new Set();
    let maxTries = 5;
    let totalCandidates = 0;
    while (playableTracks.length < minPlayable && maxTries-- > 0) {
      const result = await recommendPython({ mood, limit: limit * 5, page });
      let candidates = result.recommendations || [];
      totalCandidates += candidates.length;
      // Enrich all candidates
      const enriched = await Promise.all(
        candidates.map(async (song) => {
          let title = song.title || '';
          let artist = song.artist || '';
          // --- Sanitize title ---
          let cleanTitle = title
            .replace(/\s*\([^)]*\)/g, '') // remove ( ... )
            .replace(/-\s*Remix/gi, '')
            .replace(/feat\..*/gi, '')
            .replace(/with .*/gi, '')
            .replace(/["'!.,:;?\[\]{}]/g, '')
            .replace(/\s+/g, ' ')
            .trim();
          // Aggressive logging
          console.log(`[ENRICH] Track: "${title}" by "${artist}" | Clean: "${cleanTitle}"`);
          // --- Spotify search ---
          let spotifyData = null;
          let audioUrl = null;
          let source = null;
          let spotifyQuery = `${cleanTitle} ${artist}`.trim();
          // 1. Try Spotify: cleanTitle + artist
          spotifyData = await searchTrack(cleanTitle, artist);
          console.log(`[SPOTIFY] Query: title="${cleanTitle}" artist="${artist}"`);
          if (spotifyData && spotifyData.previewUrl) {
            audioUrl = spotifyData.previewUrl;
            source = 'spotify';
            console.log(`[SPOTIFY] Found preview_url: ${audioUrl}`);
          } else {
            console.log(`[SPOTIFY] No preview_url for title+artist. Retrying with title only...`);
            // 2. Retry Spotify: cleanTitle only
            let soloSpotify = await searchTrack(cleanTitle, '');
            console.log(`[SPOTIFY] Query: title="${cleanTitle}" artist=""`);
            if (soloSpotify && soloSpotify.previewUrl) {
              audioUrl = soloSpotify.previewUrl;
              source = 'spotify';
              console.log(`[SPOTIFY] Found preview_url (title only): ${audioUrl}`);
            } else {
              console.log(`[SPOTIFY] No preview_url for title only.`);
            }
          }
          // --- Deezer fallback ---
          if (!audioUrl) {
            // 3. Deezer: try artist + title, then title only, then artist top tracks
            let deezerPreview = null;
            let deezerResults = [];
            // (a) artist + title
            let deezerQuery1 = `${artist} ${cleanTitle}`.trim();
            let res1 = await searchDeezerTrack(deezerQuery1, '');
            if (res1 && res1.results && Array.isArray(res1.results)) {
              deezerResults = res1.results;
              console.log(`[DEEZER] Query: "${deezerQuery1}" | Results: ${deezerResults.length}`);
              deezerPreview = deezerResults.find(d => d.preview);
            } else if (res1 && res1.previewUrl) {
              // legacy single result
              deezerPreview = res1;
              deezerResults = [res1];
              console.log(`[DEEZER] Query: "${deezerQuery1}" | Results: 1`);
            }
            // (b) title only if not found
            if (!deezerPreview) {
              let deezerQuery2 = cleanTitle;
              let res2 = await searchDeezerTrack(deezerQuery2, '');
              if (res2 && res2.results && Array.isArray(res2.results)) {
                deezerResults = res2.results;
                console.log(`[DEEZER] Query: "${deezerQuery2}" | Results: ${deezerResults.length}`);
                deezerPreview = deezerResults.find(d => d.preview);
              } else if (res2 && res2.previewUrl) {
                deezerPreview = res2;
                deezerResults = [res2];
                console.log(`[DEEZER] Query: "${deezerQuery2}" | Results: 1`);
              }
            }
            // (c) artist top tracks if still not found
            if (!deezerPreview && artist) {
              // Use Deezer artist search API for top tracks
              try {
                const axios = require('axios');
                const searchArtistUrl = `https://api.deezer.com/search/artist?q=${encodeURIComponent(artist)}`;
                const artistRes = await axios.get(searchArtistUrl);
                const artistId = artistRes.data.data && artistRes.data.data[0]?.id;
                if (artistId) {
                  const topTracksUrl = `https://api.deezer.com/artist/${artistId}/top?limit=5`;
                  const topRes = await axios.get(topTracksUrl);
                  const topTracks = topRes.data.data || [];
                  console.log(`[DEEZER] Artist top tracks for "${artist}": ${topTracks.length}`);
                  deezerPreview = topTracks.find(d => d.preview);
                }
              } catch (e) {
                console.log(`[DEEZER] Artist top tracks error: ${e.message}`);
              }
            }
            if (deezerPreview && (deezerPreview.preview || deezerPreview.previewUrl)) {
              audioUrl = deezerPreview.preview || deezerPreview.previewUrl;
              source = 'deezer';
              console.log(`[DEEZER] Found preview: ${audioUrl}`);
            } else {
              console.log(`[DEEZER] No preview found for any query.`);
            }
          }
          if (!audioUrl) {
            console.log(`[PREVIEW] No preview found for "${title}" by "${artist}"`);
            return null;
          }
          // Only keep unique, playable tracks
          const cacheKey = `${cleanTitle}::${artist}`;
          if (seen.has(cacheKey)) return null;
          seen.add(cacheKey);
          return {
            ...song,
            title: cleanTitle,
            audioUrl,
            spotifyUrl: spotifyData?.spotifyUrl || null,
            image: spotifyData?.image || null,
            source,
          };
        })
      );
      playableTracks = playableTracks.concat(enriched.filter(x => x && x.audioUrl));
      page++;
    }
    // Only return up to requested limit
    playableTracks = playableTracks.slice(0, limit);
    res.json({
      recommendations: playableTracks,
      explanation: `Found ${playableTracks.length} playable tracks (${playableTracks.filter(t=>t.source==='spotify').length} from Spotify, ${playableTracks.filter(t=>t.source==='deezer').length} from Deezer)`,
      source: 'ml+spotify+deezer',
      total: playableTracks.length,
      page: 1,
      pages: 1
    });
  } catch (err) {
    console.error('Python error:', err);
    res.status(500).json({ error: err.toString() });
  }
});

module.exports = router;
