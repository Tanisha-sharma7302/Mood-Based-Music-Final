const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Dummy track data for testing UI without real Spotify connection
const dummyTracks = [
  {
    id: 'track-1',
    title: 'Neon Nights',
    artist: 'Static Pulse',
    genres: ['Synthwave', 'Electronic'],
    image: 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=500&h=500&fit=crop',
    audioUrl: null
  },
  {
    id: 'track-2',
    title: 'Cyber Dreams',
    artist: 'Velvet Echo',
    genres: ['Cyberpunk', 'Chill'],
    image: 'https://images.unsplash.com/photo-1557672172-298e090bd0f1?w=500&h=500&fit=crop',
    audioUrl: null
  },
  {
    id: 'track-3',
    title: 'Electric Horizon',
    artist: 'The Circuit',
    genres: ['Electronic', "Dance"],
    image: 'https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?w=500&h=500&fit=crop',
    audioUrl: null
  },
  {
    id: 'track-4',
    title: 'Midnight Drive',
    artist: 'Kavinsky',
    genres: ['Synthwave', "Driving"],
    image: 'https://images.unsplash.com/photo-1517430529647-90cce5b4fb15?w=500&h=500&fit=crop',
    audioUrl: null
  }
];

// Health route
app.get('/', (req, res) => {
  res.json({
    ok: true,
    message: 'Backend API is running 🚀',
  });
});

// Spotify Status Map
app.get('/api/spotify/status', (req, res) => {
  // Returns dummy status
  res.json({
    configured: true,
    available: false,
    message: 'Spotify is not connected. Serving dummy local backend tracks.'
  });
});

// Register recommend route (unified for /api/recommend and /api/recommendations)
const recommendRouter = require('./routes/recommend');
app.use('/api/recommend', recommendRouter);
app.use('/api/recommendations', recommendRouter);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});