import pandas as pd

df = pd.read_csv('spotify_songs.csv')
print(df.columns.tolist())
print(df[['genres', 'track_name', 'track_artist']].head(20).to_string(index=False))
print('---')
for i, g in enumerate(df['genres'].dropna().astype(str).head(50).tolist(), 1):
    print(i, g)
