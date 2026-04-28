# ============================================================
# MOOD-BASED MUSIC RECOMMENDATION SYSTEM
# BCA Mini Project | GLA University, Mathura
# Group 21 | Tanisha, Tanya, Tanmay
# ============================================================

# ── SECTION A: Install libraries ────────────────────────────
# Run this cell first in Google Colab
# !pip install nltk scikit-learn pandas numpy --quiet

# ── SECTION B: Import all libraries ─────────────────────────
import pandas as pd
import numpy as np
import nltk
import re
import warnings
warnings.filterwarnings("ignore")

from nltk.corpus import stopwords
from nltk.tokenize import word_tokenize
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, classification_report

# Download NLTK data (only runs once)
nltk.download('punkt', quiet=True)
nltk.download('stopwords', quiet=True)

print("✅ All libraries loaded successfully!")


# ── SECTION C: Load dataset from Google Colab ───────────────
try:
    df = pd.read_csv("spotify_songs.csv")
    print(f"✅ Dataset loaded! Shape: {df.shape}")
    print(f"   Columns found: {list(df.columns)}\n")
except FileNotFoundError:
    print("❌ ERROR: 'spotify_songs.csv' not found!")
    print("   Please upload it using: Files → Upload to session storage")
    raise


# ── SECTION D: Create 'mood' column if missing ──────────────
# If the dataset already has a 'mood' column, we use it.
# Otherwise we generate it using 'valence' and 'energy' audio features.
# Logic:
#   valence = positivity of sound (0 = sad, 1 = happy)
#   energy  = intensity/activity (0 = calm, 1 = energetic)

def assign_mood(row):
    try:
        valence = float(row['valence'])
        energy  = float(row['energy'])
    except:
        return 'calm'  # default if values are missing

    if valence >= 0.6 and energy >= 0.6:
        return 'happy'
    elif valence <= 0.4 and energy <= 0.5:
        return 'sad'
    elif valence <= 0.4 and energy >= 0.6:
        return 'angry'
    elif valence >= 0.5 and energy <= 0.45:
        return 'calm'
    else:
        return 'energetic'

# Check if 'mood' column exists, else generate it
if 'mood' not in df.columns:
    print("⚠️  'mood' column not found. Generating from valence & energy...")
    if 'valence' in df.columns and 'energy' in df.columns:
        df['mood'] = df.apply(assign_mood, axis=1)
        print("✅ Mood column created from audio features!")
    else:
        # Fallback: randomly assign moods for demonstration
        print("⚠️  valence/energy not found either. Assigning random moods for demo...")
        moods = ['happy', 'sad', 'angry', 'calm', 'energetic']
        df['mood'] = np.random.choice(moods, size=len(df))
else:
    # Normalize existing mood column to lowercase
    df['mood'] = df['mood'].str.lower().str.strip()
    print("✅ Existing 'mood' column found and normalized!")

# Check for required columns: track_name, track_artist
for col in ['track_name', 'track_artist']:
    if col not in df.columns:
        # Try common alternative names
        alt_names = {
            'track_name':   ['song', 'title', 'name', 'song_name', 'Song Name'],
            'track_artist': ['artist', 'singer', 'artist_name', 'Artist']
        }
        found = False
        for alt in alt_names[col]:
            if alt in df.columns:
                df.rename(columns={alt: col}, inplace=True)
                print(f"   Renamed '{alt}' → '{col}'")
                found = True
                break
        if not found:
            df[col] = 'Unknown'  # placeholder if completely missing

print(f"\n📊 Mood distribution in dataset:")
print(df['mood'].value_counts())
print()


# ── SECTION E: Build labeled text dataset for ML training ───
# We create a training set of example mood sentences.
# The ML model learns: "which words → which mood?"
# This is our supervised learning training data.

mood_sentences = {
    'happy': [
        "I am feeling very happy and joyful today",
        "I feel great excited and cheerful",
        "feeling fantastic and on top of the world",
        "today is a wonderful day I am so glad",
        "I am in a great mood everything is perfect",
        "so much joy and happiness right now",
        "feeling blissful and elated today",
        "life is beautiful I feel amazing",
        "super excited and thrilled about everything",
        "feeling positive cheerful and delightful",
        "I love today everything is going so well",
        "happy times celebrating good moments",
    ],
    'sad': [
        "I feel very sad and depressed today",
        "feeling heartbroken and miserable",
        "I am upset crying and feeling low",
        "nothing is going right I feel terrible",
        "feeling lonely and gloomy today",
        "I miss someone and feeling very down",
        "so much pain and grief today",
        "I feel like crying everything is wrong",
        "feeling hopeless and broken inside",
        "deep sadness and sorrow in my heart",
        "I am very disappointed and hurt",
        "feeling melancholic and blue today",
        "I am having a bad day and I just want to stay in bed",
        "everything feels wrong and I am not okay",
        "today is a terrible day and I feel so low",
        "my mood is bad and I cannot stop crying",
    ],
    'angry': [
        "I am very angry and furious right now",
        "feeling frustrated and irritated",
        "I am so mad and enraged today",
        "everything is making me angry and aggressive",
        "feeling intense rage and hatred",
        "I want to scream I am so angry",
        "burning with anger and frustration",
        "feeling hostile and aggressive today",
        "so irritated and annoyed by everything",
        "I cannot control my anger right now",
        "feeling violent and outraged",
        "extremely furious and upset today",
    ],
    'calm': [
        "I feel very calm and relaxed today",
        "feeling peaceful and at ease",
        "I am very serene and comfortable",
        "feeling tranquil and quiet today",
        "I just want to relax and feel peaceful",
        "feeling soothed and gentle today",
        "very still and composed right now",
        "I feel meditative and restful",
        "everything is slow and peaceful today",
        "feeling mellow and easygoing",
        "soft and quiet mood today feeling chill",
        "I am at peace with myself today",
    ],
    'energetic': [
        "I feel very energetic and pumped up today",
        "feeling so active motivated and ready to go",
        "I am hyped up and full of energy",
        "lets workout I feel powerful and strong",
        "feeling dynamic and full of adrenaline",
        "I want to run dance and jump around",
        "feeling unstoppable and driven right now",
        "super motivated and active today",
        "I have so much energy and enthusiasm",
        "feeling fierce bold and powerful",
        "ready to take on the world feeling strong",
        "high energy mode activated lets go",
        "I am totally energized and excited to move",
        "today I feel electric and alive",
    ]
}

# Convert to DataFrame for training
texts, labels = [], []
for mood, sentences in mood_sentences.items():
    for sentence in sentences:
        texts.append(sentence)
        labels.append(mood)

train_df = pd.DataFrame({'text': texts, 'mood': labels})
print(f"✅ Training data created: {len(train_df)} labeled sentences across 5 moods\n")


# ── SECTION F: Text Preprocessing ───────────────────────────
# Clean text before feeding to ML model:
# Step 1 → Lowercase everything
# Step 2 → Remove punctuation and numbers
# Step 3 → Tokenize (split into words)
# Step 4 → Remove stopwords (like "I", "am", "the", "is")

stop_words = set(stopwords.words('english'))

def preprocess_text(text):
    if not text or not isinstance(text, str):
        return ""

    # Step 1: Lowercase
    text = text.lower()

    # Step 2: Remove punctuation and numbers
    text = re.sub(r'[^a-z\s]', '', text)

    # Step 3: Tokenize
    tokens = word_tokenize(text)

    # Step 4: Remove stopwords
    tokens = [word for word in tokens if word not in stop_words and len(word) > 1]

    return ' '.join(tokens)

# Apply preprocessing to training data
train_df['clean_text'] = train_df['text'].apply(preprocess_text)

print("✅ Text preprocessing done!")
print("   Example:")
print(f"   Original : 'I feel very sad and depressed today'")
print(f"   Cleaned  : '{preprocess_text('I feel very sad and depressed today')}'")
print()


# ── SECTION G: Train the ML Model ───────────────────────────
# TF-IDF Vectorizer converts text → numbers (word importance scores)
# Logistic Regression is the classifier that learns mood patterns

# Step 1: TF-IDF Vectorization
tfidf = TfidfVectorizer(
    ngram_range=(1, 2),  # Use single words AND word pairs
    max_features=500,     # Keep top 500 most useful features
    min_df=1
)

X = tfidf.fit_transform(train_df['clean_text'])
y = train_df['mood']

# Step 2: Train/Test Split (80% train, 20% test)
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42, stratify=y
)

# Step 3: Train Logistic Regression classifier
model = LogisticRegression(max_iter=1000, random_state=42, C=1.0)
model.fit(X_train, y_train)

# Step 4: Show model accuracy
y_pred = model.predict(X_test)
accuracy = accuracy_score(y_test, y_pred)

print("=" * 50)
print("       🤖 ML MODEL TRAINING COMPLETE")
print("=" * 50)
print(f"   Algorithm : Logistic Regression")
print(f"   Vectorizer: TF-IDF (ngram 1-2, max 500 features)")
print(f"   Train size : {X_train.shape[0]} sentences")
print(f"   Test size  : {X_test.shape[0]} sentences")
print(f"   ✅ Model Accuracy: {accuracy * 100:.2f}%")
print("=" * 50)
print()


# ── SECTION H: Predict mood + Recommend songs ───────────────
# Core function: takes user input → predicts mood → returns songs

# Comprehensive sentiment lexicon with intensity levels (8 mood categories)
sentiment_lexicon = {
    'happy': {
        'level_3': ['won', 'win', 'champion', 'victory', 'success', 'accomplished'],
        'level_2': ['great', 'amazing', 'wonderful', 'fantastic', 'awesome', 'very happy', 'so happy', 'joyful', 'cheerful', 'blessed', 'proud', 'celebrating', 'gave birth', 'new baby', 'baby born'],
        'level_1': ['happy', 'good', 'glad', 'delighted', 'pleased', 'good news', 'enjoy', 'like']
    },
    'romantic': {
        'level_3': ['in love', 'deeply in love', 'passionate love', 'soulmate'],
        'level_2': ['love', 'romantic', 'beloved', 'romance', 'affectionate', 'tender', 'adore', 'cherish', 'crush', 'infatuated'],
        'level_1': ['like', 'care', 'sweet', 'intimate']
    },
    'excited': {
        'level_3': ['thrilled', 'ecstatic', 'overjoyed', 'elated', 'exhilarated'],
        'level_2': ['excited', 'exuberant', 'enthusiastic', 'eager', 'pumped', 'hyped', 'stoked', 'fired up', 'buzzing'],
        'level_1': ['interested', 'keen', 'looking forward', 'anticipating']
    },
    'sad': {
        'level_3': ['depressed', 'suicidal', 'hopeless', 'devastated', 'broken hearted', 'miserable'],
        'level_2': ['sad', 'down', 'upset', 'heartbroken', 'lonely', 'terrible', 'awful', 'crying', 'hurting', 'gloomy', 'blue', 'hurt', 'mourning', 'grieving'],
        'level_1': ['bad day', 'not good', 'feeling bad', 'not okay', 'unwanted', 'unhappy', 'sorry' ]
    },
    'anxious': {
        'level_3': ['panic', 'panicked', 'terrified', 'overwhelmed', 'paranoid', 'intense anxiety'],
        'level_2': ['anxious', 'nervous', 'worried', 'stressed', 'afraid', 'fearful', 'tense', 'uneasy', 'concerned', 'jittery'],
        'level_1': ['unsure', 'apprehensive', 'cautious', 'uncertain']
    },
    'angry': {
        'level_3': ['furious', 'enraged', 'livid', 'rage', 'violently angry', 'burning with anger', 'seething'],
        'level_2': ['angry', 'mad', 'irritated', 'frustrated', 'hostile', 'resentful', 'hate', 'screaming', 'explosive', 'outraged', 'bitter'],
        'level_1': ['annoyed', 'bothered', 'fed up', 'pissed']
    },
    'calm': {
        'level_3': ['meditation', 'meditative', 'perfectly balanced', 'enlightened', 'zen'],
        'level_2': ['calm', 'peaceful', 'serene', 'tranquil', 'at ease', 'relaxed', 'rested', 'centered', 'composed', 'peaceful mind'],
        'level_1': ['chill', 'content', 'quiet', 'restful', 'comfortable', 'settled']
    },
    'energetic': {
        'level_3': ['unstoppable', 'powerhouse', 'electric', 'supersonic', 'explosive energy'],
        'level_2': ['energetic', 'active', 'driven', 'motivated', 'dynamic', 'vigorous', 'vibrant', 'spirited', 'gym', 'workout', 'exercise', 'training', 'sports', 'running', 'jogging', 'swimming', 'dancing', 'playing', 'training'],
        'level_1': ['ready to go', 'full of energy', 'strong', 'active spirit', 'lively']
    }
}

# Negation words that flip sentiment
negation_words = {'not', 'no', 'dont', 'dont', 'wont', 'cant', 'never', 'neither', 'nobody'}


def detect_negation(text, keyword_pos):
    """Check if a keyword has a negation before it."""
    words_before = text[:keyword_pos].split()
    if len(words_before) > 0:
        last_word = words_before[-1].lower()
        if last_word in negation_words:
            return True
    return False


def flip_mood(mood):
    """Flip a mood when negated (e.g., 'not happy' -> 'sad')."""
    flip_map = {
        'happy': 'sad',
        'romantic': 'sad',
        'excited': 'calm',
        'sad': 'happy',
        'anxious': 'calm',
        'calm': 'energetic',
        'energetic': 'calm',
        'angry': 'calm'
    }
    return flip_map.get(mood, mood)


def is_meta_language(user_input):
    """Detect if user is asking about/complaining about the mood detection itself."""
    text = user_input.lower()
    meta_patterns = [
        'why', 'how', 'what', 'show me', 'showing me',
        'detect', 'classification', 'why is it', 'why does it',
        'fix this', 'correct this', 'please fix', 'fix it',
        'improve', 'wrong', 'incorrect', 'mistake', 'error',
        'see this input', 'this input', 'this is'
    ]
    
    for pattern in meta_patterns:
        if pattern in text:
            return True
    return False


def extract_mood_keywords(user_input):
    """Return matched mood keywords from user input with intensity."""
    text = user_input.lower()
    # Remove punctuation for matching but keep original positions
    text_clean = re.sub(r'[^a-z0-9\s]', ' ', text)
    matched = []

    # Search through sentiment lexicon
    for mood, levels in sentiment_lexicon.items():
        for level, keywords in levels.items():
            for keyword in keywords:
                # Check both original text and cleaned text for flexible matching
                if keyword in text or keyword in text_clean:
                    pos = text.find(keyword) if keyword in text else text_clean.find(keyword)
                    negated = detect_negation(text, pos) if pos >= 0 else detect_negation(text_clean, pos)
                    final_mood = flip_mood(mood) if negated else mood
                    intensity = int(level.split('_')[1])
                    matched.append((final_mood, keyword, intensity))

    return matched


def rule_based_mood(user_input):
    """Predict mood using sentiment lexicon with weighted scoring."""
    # Skip sentiment rules for meta-language (questions about classification)
    if is_meta_language(user_input):
        return None, []
    
    keywords = extract_mood_keywords(user_input)
    if not keywords:
        return None, []

    scores = {mood: 0 for mood in sentiment_lexicon}
    mood_keywords = {mood: [] for mood in sentiment_lexicon}
    
    for mood, keyword, intensity in keywords:
        weight = intensity * 2  # Intensity 1, 2, 3 → weights 2, 4, 6
        scores[mood] += weight
        mood_keywords[mood].append(keyword)

    best_mood = max(scores, key=scores.get)
    if scores[best_mood] == 0:
        return None, []

    return best_mood, mood_keywords[best_mood]




def predict_mood(user_input):
    """Cleans user input and predicts mood using trained ML model."""
    if not user_input.strip():
        return None

    # Detect if user is asking about/complaining about classification (meta-language)
    if is_meta_language(user_input):
        return None

    rule_mood, matched_keywords = rule_based_mood(user_input)
    if rule_mood is not None:
        return rule_mood, 100.0, matched_keywords

    clean = preprocess_text(user_input)
    if not clean:
        return None
    vec = tfidf.transform([clean])
    predicted = model.predict(vec)[0]
    # Get confidence probabilities
    proba = model.predict_proba(vec)[0]
    confidence = max(proba) * 100
    return predicted, confidence, []


def map_mood_to_dataset(detected_mood):
    """Map the 8 detected moods to the 5 available dataset moods."""
    mood_mapping = {
        'happy': 'happy',
        'romantic': 'happy',       # Romance -> Happy songs
        'excited': 'energetic',    # Excitement -> Energetic songs
        'sad': 'sad',
        'anxious': 'calm',         # Anxiety -> Calm songs for relaxation
        'angry': 'angry',
        'calm': 'calm',
        'energetic': 'energetic'
    }
    return mood_mapping.get(detected_mood, detected_mood)


def recommend_songs(mood, dataframe, top_n=5):
    """Filters songs by mood and returns top N recommendations."""
    # Map 8 moods to 5 dataset moods
    dataset_mood = map_mood_to_dataset(mood)
    mood_songs = dataframe[dataframe['mood'].str.lower() == dataset_mood.lower()]

    if mood_songs.empty:
        return None

    # Shuffle and pick top_n to add variety
    mood_songs = mood_songs.sample(frac=1, random_state=None).reset_index(drop=True)
    return mood_songs[['track_name', 'track_artist']].head(top_n)


def recommend_songs_by_category(mood, dataframe, top_n=5):
    """Return separate Hollywood and Bollywood recommendations."""
    dataset_mood = map_mood_to_dataset(mood)
    mood_songs = dataframe[dataframe['mood'].str.lower() == dataset_mood.lower()]
    if mood_songs.empty:
        return {'Hollywood': None, 'Bollywood': None}

    genres = mood_songs['genres'].astype(str).fillna('')
    bollywood_songs = mood_songs[genres.str.contains('bollywood', case=False, na=False)]
    hollywood_songs = mood_songs[~genres.str.contains('bollywood', case=False, na=False)]

    if bollywood_songs.empty:
        bollywood_songs = mood_songs.sample(frac=1, random_state=None).reset_index(drop=True)
    else:
        bollywood_songs = bollywood_songs.sample(frac=1, random_state=None).reset_index(drop=True)

    if hollywood_songs.empty:
        hollywood_songs = mood_songs.sample(frac=1, random_state=None).reset_index(drop=True)
    else:
        hollywood_songs = hollywood_songs.sample(frac=1, random_state=None).reset_index(drop=True)

    return {
        'Hollywood': hollywood_songs[['track_name', 'track_artist']].head(top_n),
        'Bollywood': bollywood_songs[['track_name', 'track_artist']].head(top_n)
    }
mood_display = {
    'happy':     ('😊', 'HAPPY'),
    'romantic':  ('💕', 'ROMANTIC / IN LOVE'),
    'excited':   ('🤩', 'EXCITED / THRILLED'),
    'sad':       ('😢', 'SAD'),
    'anxious':   ('😰', 'ANXIOUS / NERVOUS'),
    'angry':     ('😠', 'ANGRY'),
    'calm':      ('😌', 'CALM / RELAXED'),
    'energetic': ('⚡', 'ENERGETIC')
}

# ── SECTION I: Main Loop for User Interaction ─────────────────────────
# Runs continuously so you can test multiple moods.
# Type 'exit' or 'quit' to stop.

if __name__ == "__main__":
    print("\n" + "=" * 55)
    print("   🎵 MOOD-BASED MUSIC RECOMMENDATION SYSTEM 🎵")
    print("   BCA Mini Project | Group 21 | GLA University")
    print("=" * 55)
    print("   Type how you are feeling and get song suggestions!")
    print("   Type 'exit' to quit.\n")

    while True:
        # ── Get user input
        try:
            user_input = input("💬 How are you feeling today? → ").strip()
        except (EOFError, KeyboardInterrupt):
            # Handles non-interactive environments or user interrupt
            user_input = "exit"

        # ── Exit condition
        if user_input.lower() in ['exit', 'quit', 'bye', 'q']:
            print("\n👋 Thank you for using the Music Recommendation System!")
            print("   Made by Tanmay Gulati | Group 21")
            break

        # ── Empty input check
        if not user_input:
            print("⚠️  Please type something about your mood!\n")
            continue

        # ── Predict mood
        result = predict_mood(user_input)
        if result is None:
            print("⚠️  Could not understand the input. Try describing your mood differently.\n")
            continue

        predicted_mood, confidence, keywords = result
        emoji, label = mood_display.get(predicted_mood, ('🎵', predicted_mood.upper()))

        # ── Display prediction
        print("\n" + "-" * 55)
        print(f"   {emoji}  Detected Mood  : {label}")
        print(f"   🎯  Confidence    : {confidence:.1f}%")
        print(f"   📝  Your Input    : \"{user_input}\"")
        if keywords:
            unique_keywords = sorted(set(keywords), key=keywords.index)
            print(f"   🔍  Keywords     : {', '.join(unique_keywords)}")
        print("-" * 55)

        # ── Get song recommendations
        recommended = recommend_songs_by_category(predicted_mood, df)

        print(f"\n   🎵 Top song suggestions for your {label} mood:\n")

        if recommended['Hollywood'] is not None and not recommended['Hollywood'].empty:
            print("   🎬 Hollywood Top 5:")
            for i, row in recommended['Hollywood'].iterrows():
                track = str(row['track_name'])[:40]
                artist = str(row['track_artist'])[:25]
                print(f"     {i+1}. {track:<40} — {artist}")
        else:
            print("   ⚠️  No Hollywood songs found for this mood.")

        print()

        if recommended['Bollywood'] is not None and not recommended['Bollywood'].empty:
            print("   🎵 Bollywood Top 5:")
            for i, row in recommended['Bollywood'].iterrows():
                track = str(row['track_name'])[:40]
                artist = str(row['track_artist'])[:25]
                print(f"     {i+1}. {track:<40} — {artist}")
        else:
            print("   ⚠️  No Bollywood songs found for this mood.")

        print("\n" + "=" * 55 + "\n")