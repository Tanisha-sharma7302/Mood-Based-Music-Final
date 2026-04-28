const moodPlaylists = {
  happy: [
    { id: 'h1', title: 'Kesariya', artist: 'Arijit Singh', image: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&h=500&fit=crop', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', genres: ['Bollywood', 'Happy'] },
    { id: 'h2', title: 'Gallan Goodiyan', artist: 'Yashita Sharma', image: 'https://images.unsplash.com/photo-1493225255756-d9584f8606e9?w=500&h=500&fit=crop', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', genres: ['Bollywood', 'Dance'] },
    { id: 'h3', title: 'Ilahi', artist: 'Arijit Singh', image: 'https://images.unsplash.com/photo-1514525253361-bee8718a300c?w=500&h=500&fit=crop', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', genres: ['Bollywood', 'Travel'] },
    { id: 'h4', title: 'Happy', artist: 'Pharrell Williams', image: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&h=500&fit=crop', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3', genres: ['Pop', 'Happy'] },
    { id: 'h5', title: "Can't Stop The Feeling", artist: 'Justin Timberlake', image: 'https://images.unsplash.com/photo-1459749411177-042180ce673c?w=500&h=500&fit=crop', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3', genres: ['Pop', 'Dance'] },
    { id: 'h6', title: 'Uptown Funk', artist: 'Mark Ronson ft. Bruno Mars', image: 'https://images.unsplash.com/photo-1514525253361-bee8718a300c?w=500&h=500&fit=crop', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3', genres: ['Funk', 'Pop'] },
    { id: 'h7', title: 'Shake It Off', artist: 'Taylor Swift', image: 'https://images.unsplash.com/photo-1493225255756-d9584f8606e9?w=500&h=500&fit=crop', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3', genres: ['Pop'] },
    { id: 'h8', title: 'Despacito', artist: 'Luis Fonsi', image: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&h=500&fit=crop', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3', genres: ['Latin'] },
    { id: 'h9', title: 'Kar Gayi Chull', artist: 'Badshah', image: 'https://images.unsplash.com/photo-1459749411177-042180ce673c?w=500&h=500&fit=crop', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3', genres: ['Bollywood'] },
    { id: 'h10', title: 'London Thumakda', artist: 'Labh Janjua', image: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&h=500&fit=crop', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-11.mp3', genres: ['Bollywood'] }
  ],
  sad: [
    { id: 's1', title: 'Channa Mereya', artist: 'Arijit Singh', image: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=500&h=500&fit=crop', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', genres: ['Bollywood', 'Sad'] },
    { id: 's2', title: 'Agar Tum Saath Ho', artist: 'Alka Yagnik', image: 'https://images.unsplash.com/photo-1421218108559-eb1ff6067301?w=500&h=500&fit=crop', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3', genres: ['Bollywood', 'Soulful'] },
    { id: 's3', title: 'Someone Like You', artist: 'Adele', image: 'https://images.unsplash.com/photo-1496293455970-f8581aae0e3c?w=500&h=500&fit=crop', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3', genres: ['Pop', 'Soul'] },
    { id: 's4', title: 'Fix You', artist: 'Coldplay', image: 'https://images.unsplash.com/photo-1453090927415-5f45085b6510?w=500&h=500&fit=crop', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3', genres: ['Alternative', 'Sad'] },
    { id: 's5', title: 'Let Her Go', artist: 'Passenger', image: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&h=500&fit=crop', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-16.mp3', genres: ['Folk', 'Acoustic'] }
  ],
  romantic: [
    { id: 'r1', title: 'Tum Hi Ho', artist: 'Arijit Singh', image: 'https://images.unsplash.com/photo-1518621736915-f3b1c41bfd00?w=500&h=500&fit=crop', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3', genres: ['Bollywood', 'Love'] },
    { id: 'r2', title: 'Raataan Lambiyan', artist: 'Jubin Nautiyal', image: 'https://images.unsplash.com/photo-1529928520614-7c76e2d99740?w=500&h=500&fit=crop', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3', genres: ['Bollywood', 'Romantic'] },
    { id: 'r3', title: 'Perfect', artist: 'Ed Sheeran', image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=500&h=500&fit=crop', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3', genres: ['Pop', 'Ballad'] },
    { id: 'r4', title: 'All Of Me', artist: 'John Legend', image: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?w=500&h=500&fit=crop', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3', genres: ['R&B', 'Soul'] },
    { id: 'r5', title: 'Kesariya', artist: 'Arijit Singh', image: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&h=500&fit=crop', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-12.mp3', genres: ['Bollywood', 'Happy'] }
  ],
  energetic: [
    { id: 'e1', title: 'Malhari', artist: 'Vishal Dadlani', image: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=500&h=500&fit=crop', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-13.mp3', genres: ['Bollywood', 'Dance'] },
    { id: 'e2', title: 'Zinda', artist: 'Siddharth Mahadevan', image: 'https://images.unsplash.com/photo-1549417229-aa67d3263c09?w=500&h=500&fit=crop', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-14.mp3', genres: ['Bollywood', 'Rock'] },
    { id: 'e3', title: 'Believer', artist: 'Imagine Dragons', image: 'https://images.unsplash.com/photo-1493225255756-d9584f8606e9?w=500&h=500&fit=crop', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-15.mp3', genres: ['Rock', 'Power'] },
    { id: 'e4', title: 'Eye of the Tiger', artist: 'Survivor', image: 'https://images.unsplash.com/photo-1533174072545-7a4b6ad7a6c3?w=500&h=500&fit=crop', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', genres: ['Rock', '80s'] },
    { id: 'e5', title: 'Hall of Fame', artist: 'The Script', image: 'https://images.unsplash.com/photo-1514525253361-bee8718a300c?w=500&h=500&fit=crop', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3', genres: ['Pop', 'Motivation'] }
  ],
  calm: [
    { id: 'c1', title: 'Kun Faya Kun', artist: 'A.R. Rahman', image: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=500&h=500&fit=crop', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3', genres: ['Bollywood', 'Sufi'] },
    { id: 'c2', title: 'Safarnama', artist: 'Lucky Ali', image: 'https://images.unsplash.com/photo-1496293455970-f8581aae0e3c?w=500&h=500&fit=crop', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3', genres: ['Bollywood', 'Chill'] },
    { id: 'c3', title: 'Night Changes', artist: 'One Direction', image: 'https://images.unsplash.com/photo-1453090927415-5f45085b6510?w=500&h=500&fit=crop', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3', genres: ['Pop', 'Acoustic'] },
    { id: 'c4', title: 'Perfect Piano', artist: 'Relaxing Music', image: 'https://images.unsplash.com/photo-1421218108559-eb1ff6067301?w=500&h=500&fit=crop', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3', genres: ['Instrumental', 'Piano'] },
    { id: 'c5', title: 'Lo-fi Focus', artist: 'Lofi Girl', image: 'https://images.unsplash.com/photo-1514525253361-bee8718a300c?w=500&h=500&fit=crop', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3', genres: ['Lofi', 'Study'] }
  ],
  hyper: [
    { id: 'hy1', title: 'Animals', artist: 'Martin Garrix', image: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=500&h=500&fit=crop', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-9.mp3', genres: ['EDM', 'Dance'] },
    { id: 'hy2', title: 'Titanium', artist: 'David Guetta', image: 'https://images.unsplash.com/photo-1459749411177-042180ce673c?w=500&h=500&fit=crop', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-10.mp3', genres: ['EDM', 'Electronic'] },
    { id: 'hy3', title: 'On Top Of The World', artist: 'Imagine Dragons', image: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&h=500&fit=crop', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-11.mp3', genres: ['Indie', 'Happy'] }
  ],
  melancholy: [
    { id: 'm1', title: 'Husn', artist: 'Anuv Jain', image: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?w=500&h=500&fit=crop', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-12.mp3', genres: ['Indie', 'Bollywood'] },
    { id: 'm2', title: 'Jo Bheji Thi Dua', artist: 'Arijit Singh', image: 'https://images.unsplash.com/photo-1421218108559-eb1ff6067301?w=500&h=500&fit=crop', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-13.mp3', genres: ['Bollywood', 'Sad'] },
    { id: 'm3', title: 'The Night We Met', artist: 'Lord Huron', image: 'https://images.unsplash.com/photo-1496293455970-f8581aae0e3c?w=500&h=500&fit=crop', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-14.mp3', genres: ['Folk', 'Indie'] }
  ],
  focus: [
    { id: 'f1', title: 'Deep Work', artist: 'Ambience', image: 'https://images.unsplash.com/photo-1514525253361-bee8718a300c?w=500&h=500&fit=crop', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-15.mp3', genres: ['Focus', 'Instrumental'] },
    { id: 'f2', title: 'Rainy Cafe', artist: 'Nature', image: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=500&h=500&fit=crop', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-16.mp3', genres: ['Ambient', 'Relax'] }
  ],
  chilled: [
    { id: 'ch1', title: 'Night Changes', artist: 'One Direction', image: 'https://images.unsplash.com/photo-1453090927415-5f45085b6510?w=500&h=500&fit=crop', audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', genres: ['Pop', 'Chill'] }
  ]
};

const keywordToMood = {
  'low': 'sad',
  'sad': 'sad',
  'unhappy': 'sad',
  'depressed': 'sad',
  'romantic': 'romantic',
  'love': 'romantic',
  'couple': 'romantic',
  'motivation': 'energetic',
  'workout': 'energetic',
  'energetic': 'energetic',
  'gym': 'energetic',
  'peace': 'calm',
  'calm': 'calm',
  'relax': 'calm',
  'study': 'focus',
  'work': 'focus',
  'focus': 'focus',
  'angry': 'hyper',
  'crazy': 'hyper',
  'party': 'happy',
  'happy': 'happy'
};

module.exports = { moodPlaylists, keywordToMood };
