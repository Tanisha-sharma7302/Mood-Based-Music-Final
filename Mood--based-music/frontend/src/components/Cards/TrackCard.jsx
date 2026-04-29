import React, { useState } from 'react';
import { MdPlayArrow, MdPause, MdFavoriteBorder, MdFavorite } from 'react-icons/md';
import { motion } from 'framer-motion';
import usePlayerStore from '../../store/usePlayerStore';
import useFavoritesStore from '../../store/useFavoritesStore';

const TrackCard = ({ track, contextPlaylist }) => {
  const { currentTrack, isPlaying, playTrack, togglePlay } = usePlayerStore();
  const { isFavorite, toggleFavorite } = useFavoritesStore();
  
  const isThisTrackPlaying = currentTrack?.id === track.id;
  const isFav = isFavorite(track.id);
  const [isHovered, setIsHovered] = useState(false);

  // Use Spotify/real album artwork, fallback to Unsplash/picsum
  const imageToUse = track.image && !track.image.includes('images.unsplash.com/error') 
    ? track.image 
    : `https://picsum.photos/seed/${track.title.replace(/\s+/g, '')}/400/400`;

  // Only allow play if audioUrl exists
  const handlePlay = (e) => {
    e.stopPropagation();
    if (!track.audioUrl) return;
    if (isThisTrackPlaying) togglePlay();
    else playTrack(track, contextPlaylist);
  };

  // Compute Spotify embed URL (if needed) before JSX
  let embedUrl = '';
  if (!track.audioUrl && track.spotifyUrl) {
    const match = typeof track.spotifyUrl === 'string' ? track.spotifyUrl.match(/\/track\/([a-zA-Z0-9]+)/) : null;
    if (match && match[1]) {
      embedUrl = `https://open.spotify.com/embed/track/${match[1]}`;
    }
  }

  return (
    <motion.div 
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className="group relative flex flex-col gap-4 cursor-pointer w-full max-w-sm mx-auto"
    >
      {/* Artwork Container */}
      <div className="relative w-full aspect-square rounded-2xl overflow-hidden shadow-lg transition-all duration-500 bg-surface">
        <motion.img 
          src={imageToUse} 
          alt={track.title} 
          animate={isHovered ? { scale: 1.05 } : { scale: 1 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="w-full h-full object-cover" 
          onError={(e) => { e.target.src = `https://picsum.photos/seed/${Math.random()}/400/400`; }}
        />
        <div className={`absolute inset-0 ring-2 ring-inset transition-all duration-500 rounded-2xl pointer-events-none ${isThisTrackPlaying ? 'ring-primary shadow-[inset_0_0_20px_rgba(255,0,127,0.5)]' : 'ring-white/10 group-hover:ring-white/30'}`}></div>

        {/* Play Overlay: If preview available, show play button and badge; else, show Spotify embed and button */}
        {track.audioUrl ? (
          <div className={`absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-300 flex flex-col items-center justify-center ${isHovered || isThisTrackPlaying ? 'opacity-100' : 'opacity-0'}`}>
            <button 
              onClick={handlePlay}
              className="w-16 h-16 rounded-full acrylic flex items-center justify-center text-white border border-white/20 hover:scale-110 transition-transform shadow-[0_0_30px_rgba(0,240,255,0.3)] mb-2"
            >
              {isThisTrackPlaying && isPlaying ? (
                <MdPause className="text-4xl shadow-black" />
              ) : (
                <MdPlayArrow className="text-4xl pl-1 shadow-black" />
              )}
            </button>
            <span className="px-2 py-0.5 rounded-full bg-green-600/90 text-xs font-bold text-white shadow mt-1">30 sec Preview</span>
            {track.spotifyUrl && (
              <a
                href={track.spotifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 px-3 py-1 rounded-full bg-green-600 hover:bg-green-700 text-white text-xs font-bold shadow border border-green-700"
                style={{ minWidth: 120, textAlign: 'center' }}
              >
                Play in Spotify
              </a>
            )}
          </div>
        ) : (
          embedUrl ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 rounded-2xl transition-opacity duration-300">
              <iframe
                src={embedUrl}
                width="88%"
                height="80"
                frameBorder="0"
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                loading="lazy"
                className="rounded-lg shadow"
                title="Spotify Player"
                style={{ minWidth: 200, minHeight: 80, background: 'black' }}
              ></iframe>
              <span className="px-2 py-0.5 rounded-full bg-green-700/90 text-xs font-bold text-white shadow mt-2">Spotify Full Track</span>
              <a
                href={track.spotifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 px-3 py-1 rounded-full bg-green-600 hover:bg-green-700 text-white text-xs font-bold shadow border border-green-700"
                style={{ minWidth: 120, textAlign: 'center' }}
              >
                Play in Spotify
              </a>
            </div>
          ) : (
            <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-white text-sm font-semibold transition-opacity duration-300 rounded-2xl">
              <span>Preview unavailable</span>
            </div>
          )
        )}


        {/* Favorite Icon Float */}
        <button 
          onClick={(e) => { e.stopPropagation(); toggleFavorite(track); }} 
          className={`absolute top-4 right-4 p-2.5 rounded-full transition-all duration-300 acrylic border border-white/10 hover:scale-110 hover:bg-white/20 ${isHovered || isFav ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-2'}`}
        >
          {isFav ? <MdFavorite className="text-xl text-primary drop-shadow-[0_0_10px_rgba(255,0,127,0.8)]" /> : <MdFavoriteBorder className="text-xl text-white" />}
        </button>

        {/* Live Audio Bars Indicator */}
        {isThisTrackPlaying && isPlaying && (
            <div className="absolute bottom-4 left-4 flex gap-1 items-end h-4 pointer-events-none">
                <div className="w-1 bg-secondary animate-[bounce_1s_infinite] h-full"></div>
                <div className="w-1 bg-primary animate-[bounce_1s_infinite_100ms] h-full"></div>
                <div className="w-1 bg-secondary animate-[bounce_1s_infinite_200ms] h-full"></div>
            </div>
        )}
      </div>

      {/* Track Info */}
      <div className="flex flex-col px-1">
        <h3 className={`font-display font-semibold text-[17px] leading-tight truncate transition-colors duration-300 ${isThisTrackPlaying ? 'text-primary drop-shadow-[0_0_8px_rgba(255,0,127,0.4)]' : 'text-white group-hover:text-secondary'}`}>
          {track.title}
        </h3>
        <p className="text-textMuted font-medium text-[13px] tracking-wide truncate mt-1 transition-colors group-hover:text-white/80">{track.artist}</p>
        {/* Audio preview player if available */}
        {track.audioUrl && (
          <audio
            src={track.audioUrl}
            controls
            className="mt-2 w-full rounded-lg shadow"
            preload="none"
          >
            Your browser does not support the audio element.
          </audio>
        )}
        {/* Spotify button if available */}
        {track.spotifyUrl && (
          <a
            href={track.spotifyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-block px-3 py-1 rounded-full bg-green-600 hover:bg-green-700 text-white text-xs font-bold shadow"
          >
            Open in Spotify
          </a>
        )}
      </div>
    </motion.div>
  );
  
};

export default TrackCard;
