import json
import sys
from pathlib import Path

import pandas as pd


DATASET_PATH = Path(__file__).with_name('spotify_songs.csv')


def derive_mood(row):
    mood = str(row.get('mood', '')).strip().lower()
    if mood and mood != 'nan':
        return mood

    try:
        valence = float(row.get('valence', 'nan'))
        energy = float(row.get('energy', 'nan'))
        danceability = float(row.get('danceability', 0.5))
    except (TypeError, ValueError):
        return 'chilled'

    # Improved mood assignment logic
    if valence >= 0.7 and energy >= 0.7:
        return 'happy'
    if valence >= 0.7 and energy < 0.7:
        return 'chilled'
    if valence < 0.4 and energy < 0.4:
        return 'sad'
    if energy >= 0.8:
        return 'energetic'
    if energy >= 0.6 and valence >= 0.5:
        return 'hyper'
    if danceability >= 0.7 and valence >= 0.5:
        return 'romantic'
    if energy <= 0.4 and valence >= 0.5:
        return 'calm'
    if energy >= 0.4 and energy <= 0.7 and valence >= 0.3:
        return 'focus'
    if valence <= 0.5 and energy <= 0.5:
        return 'melancholy'
    return 'chilled'


def build_title(row):
    title = row.get('track_name') or row.get('title') or row.get('song') or row.get('name')
    artist = row.get('track_artist') or row.get('artist') or row.get('singer') or row.get('artist_name')
    if pd.isna(artist):
        artist = 'Unknown Artist'
    return str(title or 'Unknown Title'), str(artist or 'Unknown Artist')


def normalize_dataset(df):
    if 'mood' not in df.columns:
        df['mood'] = df.apply(derive_mood, axis=1)
    else:
        df['mood'] = df['mood'].astype(str).str.lower().str.strip().replace({'nan': 'chilled'})

    if 'track_name' not in df.columns:
        for alt in ['title', 'song', 'name', 'song_name']:
            if alt in df.columns:
                df = df.rename(columns={alt: 'track_name'})
                break

    if 'track_artist' not in df.columns:
        for alt in ['artist', 'singer', 'artist_name']:
            if alt in df.columns:
                df = df.rename(columns={alt: 'track_artist'})
                break

    if 'genres' not in df.columns:
        if 'genre' in df.columns:
            df['genres'] = df['genre']
        else:
            df['genres'] = ''

    return df


def get_related_moods(mood):
    relation_map = {
        'happy': ['energetic', 'chilled', 'pop', 'dance'],
        'sad': ['melancholy', 'calm', 'soul', 'acoustic'],
        'calm': ['chilled', 'focus', 'ambient', 'instrumental'],
        'energetic': ['hyper', 'happy', 'workout', 'rock'],
        'romantic': ['calm', 'happy', 'love', 'slow'],
        'melancholy': ['sad', 'calm', 'indie'],
        'focus': ['calm', 'chilled', 'lofi'],
        'hyper': ['energetic', 'happy', 'edm'],
        'chilled': ['calm', 'focus', 'jazz'],
        'angry': ['energetic', 'rock', 'metal'],
    }
    return relation_map.get(mood, [])


def to_frontend_track(row):
    title, artist = build_title(row)
    genres = row.get('genres', '')
    if pd.isna(genres):
        genres = ''
    if isinstance(genres, str):
        genre_list = [g.strip() for g in genres.split(',') if g.strip()]
    else:
        genre_list = [str(genres)]

    popularity = row.get('popularity', None)
    if (popularity is None or pd.isna(popularity)) and 'track_popularity' in row:
        popularity = row.get('track_popularity')
    if popularity is None or pd.isna(popularity):
        for alt in ['Popularity', 'pop', 'score']:
            if alt in row:
                popularity = row.get(alt)
                break
    try:
        popularity = int(float(popularity))
    except (TypeError, ValueError):
        popularity = 50

    track_id = int(row.get('id', row.name))
    return {
        'id': str(track_id),
        'title': title,
        'artist': artist,
        'genres': genre_list,
        'mood': str(row.get('mood', 'chilled')).lower(),
        'popularity': popularity,
        'image': row.get('image', 'https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?w=500&h=500&fit=crop'),
        'audioUrl': row.get('audioUrl', None),
    }


def recommend(payload):
    mood = str(payload.get('mood', 'chilled')).strip().lower() or 'chilled'
    # Map frontend moods to dataset moods if needed
    mood_map = {
        'happy': 'happy',
        'sad': 'sad',
        'calm': 'calm',
        'energetic': 'energetic',
        'romantic': 'romantic',
        'melancholy': 'melancholy',
        'focus': 'focus',
        'hyper': 'hyper',
        'chilled': 'chilled',
    }
    mapped_mood = mood_map.get(mood, 'chilled')
    query = str(payload.get('query', '')).strip().lower()
    limit = int(payload.get('limit', 20) or 20)
    page = int(payload.get('page', 1) or 1)
    intensity = int(payload.get('intensity', 50) or 50)

    if not DATASET_PATH.exists():
        raise FileNotFoundError(f'Dataset not found: {DATASET_PATH}')

    df = normalize_dataset(pd.read_csv(DATASET_PATH))

    related = get_related_moods(mapped_mood)
    if intensity < 65 and related:
        mood_frame = df[df['mood'].isin([mapped_mood] + related)].copy()
    else:
        mood_frame = df[df['mood'] == mapped_mood].copy()

    # If still empty, fallback to random sample
    if mood_frame.empty:
        mood_frame = df.sample(n=min(limit, len(df))) if len(df) > 0 else df.copy()

    if query:
        query_mask = (
            mood_frame['track_name'].astype(str).str.contains(query, case=False, na=False)
            | mood_frame['track_artist'].astype(str).str.contains(query, case=False, na=False)
            | mood_frame['genres'].astype(str).str.contains(query, case=False, na=False)
            | mood_frame['mood'].astype(str).str.contains(query, case=False, na=False)
        )
        filtered = mood_frame[query_mask].copy()
        if not filtered.empty:
            mood_frame = filtered
        else:
            # If no matches in mood_frame, search whole dataset as fallback
            global_mask = (
                df['track_name'].astype(str).str.contains(query, case=False, na=False)
                | df['track_artist'].astype(str).str.contains(query, case=False, na=False)
                | df['genres'].astype(str).str.contains(query, case=False, na=False)
            )
            global_filtered = df[global_mask].copy()
            if not global_filtered.empty:
                mood_frame = global_filtered

    sort_column = 'popularity' if 'popularity' in mood_frame.columns else None
    if sort_column:
        mood_frame = mood_frame.sort_values(by=sort_column, ascending=False, kind='mergesort')

    start = max(page - 1, 0) * limit
    end = start + limit
    page_frame = mood_frame.iloc[start:end]

    recommendations = [to_frontend_track(row) for _, row in page_frame.iterrows()]
    total = int(len(mood_frame))
    pages = max((total + limit - 1) // limit, 1) if total else 1

    # Always ensure recommendations is not empty
    if not recommendations:
        fallback_frame = df.sample(n=min(limit, len(df))) if len(df) > 0 else []
        recommendations = [to_frontend_track(row) for _, row in fallback_frame.iterrows()] if hasattr(fallback_frame, 'iterrows') else []
        explanation = f'No recommendations found for mood "{mood}". Showing random tracks instead.'
    else:
        explanation = f'Found {len(recommendations)} tracks for "{mood}" from the ML dataset.'
        if query:
            explanation += f' Filtered by "{query}".'

    return {
        'recommendations': recommendations,
        'explanation': explanation,
        'source': 'ml-dataset',
        'mood': mood,
        'total': total,
        'page': page,
        'pages': pages,
    }


def main():
    if len(sys.argv) > 1:
        raw_input = sys.argv[1]
    else:
        raw_input = sys.stdin.read().strip()
    
    if not raw_input:
        raw_input = '{}'

    payload = json.loads(raw_input)
    result = recommend(payload)
    sys.stdout.write(json.dumps(result, ensure_ascii=False))


if __name__ == '__main__':
    try:
        main()
    except Exception as exc:
        sys.stderr.write(str(exc))
        sys.exit(1)