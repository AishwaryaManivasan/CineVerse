// Genuine Content-Based Recommendation Engine using TF-IDF & Cosine Similarity
// Implemented in pure JavaScript with zero external ML dependencies.

import { MOODS } from '../data/moviesDataset.js';

const STOPWORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'if', 'while', 'when', 'where', 'after',
  'before', 'during', 'until', 'against', 'into', 'through', 'across', 'around',
  'among', 'between', 'from', 'with', 'without', 'within', 'about', 'above',
  'below', 'under', 'over', 'for', 'of', 'on', 'in', 'at', 'by', 'to', 'up',
  'out', 'off', 'as', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'have', 'has', 'had', 'do', 'does', 'did', 'can', 'could', 'will', 'would',
  'shall', 'should', 'may', 'might', 'must', 'that', 'this', 'these', 'those',
  'who', 'whom', 'whose', 'which', 'what', 'he', 'she', 'it', 'they', 'we',
  'you', 'i', 'him', 'her', 'his', 'hers', 'its', 'their', 'theirs', 'our',
  'your', 'my', 'me', 'us', 'them', 'one', 'two', 'three', 'four', 'five',
  'new', 'old', 'own', 'only', 'just', 'very', 'more', 'most', 'also', 'each',
  'every', 'both', 'all', 'some', 'no', 'not', 'nor', 'so', 'than', 'too',
  'turns', 'finds', 'must', 'forces', 'forcing', 'discovers', 'named', 'set',
  'series', 'movie', 'film', 'story', 'life', 'lives', 'man', 'woman', 'young'
]);

const MOOD_MAP = new Map(MOODS.map((m) => [m.id, m]));

/**
 * Normalizes a word token lightly while preserving clean readability.
 */
function normalizeToken(raw) {
  let word = raw.toLowerCase().trim();
  if (word.length <= 2) return '';

  // Handle common English plural/inflection suffixes cleanly
  if (word.endsWith('ies') && word.length > 4) {
    word = word.slice(0, -3) + 'y';
  } else if (word.endsWith('es') && word.length > 4 && !word.endsWith('ses')) {
    word = word.slice(0, -2);
  } else if (word.endsWith('s') && word.length > 3 && !word.endsWith('ss')) {
    word = word.slice(0, -1);
  }

  if (word.endsWith('ing') && word.length > 5) {
    word = word.slice(0, -3);
  } else if (word.endsWith('ed') && word.length > 4) {
    word = word.slice(0, -2);
  }

  return word;
}

/**
 * Tokenizes free text into normalized terms excluding stopwords.
 */
export function tokenizeText(text) {
  if (!text) return [];
  const cleaned = String(text)
    .toLowerCase()
    .replace(/['’]s\b/g, '')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/-/g, ' ');

  const rawWords = cleaned.split(/\s+/);
  const tokens = [];

  for (const w of rawWords) {
    if (!w || w.length < 2 || STOPWORDS.has(w)) continue;
    const norm = normalizeToken(w);
    if (norm && norm.length >= 2 && !STOPWORDS.has(norm)) {
      tokens.push({ term: norm, label: w });
    }
  }
  return tokens;
}

/**
 * Adds weighted exact or tokenized features into a term-frequency map.
 */
function addWeightedText(termCounts, labelMap, text, weight = 1) {
  const tokens = tokenizeText(text);
  for (const { term, label } of tokens) {
    termCounts.set(term, (termCounts.get(term) || 0) + weight);
    if (!labelMap.has(term)) {
      labelMap.set(term, label);
    }
  }
}

function addExactFeature(termCounts, labelMap, key, displayLabel, weight = 1) {
  const norm = key.toLowerCase().replace(/\s+/g, '_');
  termCounts.set(norm, (termCounts.get(norm) || 0) + weight);
  if (!labelMap.has(norm)) {
    labelMap.set(norm, displayLabel);
  }
}

/**
 * Builds the weighted bag-of-words representation for a movie/drama item.
 * Combines description, genres, language, country, moods, and cast.
 */
function buildMovieTermCounts(movie, labelMap) {
  const counts = new Map();

  // 1. Genres (high semantic weight: 3.0)
  for (const genre of movie.genres || []) {
    addExactFeature(counts, labelMap, `genre:${genre}`, genre, 3.0);
    addWeightedText(counts, labelMap, genre, 1.5);
  }

  // 2. Language & Country (weight: 2.5)
  if (movie.language) {
    addExactFeature(counts, labelMap, `lang:${movie.language}`, movie.language, 2.5);
    addWeightedText(counts, labelMap, movie.language, 1.5);
  }
  if (movie.country) {
    addExactFeature(counts, labelMap, `country:${movie.country}`, movie.country, 2.0);
    addWeightedText(counts, labelMap, movie.country, 1.0);
  }

  // 3. Moods + Mood keywords (weight: 2.0)
  for (const moodId of movie.moods || []) {
    const moodObj = MOOD_MAP.get(moodId);
    if (moodObj) {
      addExactFeature(counts, labelMap, `mood:${moodId}`, moodObj.label, 2.2);
      addWeightedText(counts, labelMap, moodObj.keywords, 0.6);
    }
  }

  // 4. Description (natural language tokens, weight: 1.4)
  addWeightedText(counts, labelMap, movie.description, 1.4);

  // 5. Title & Format (weight: 1.0)
  addWeightedText(counts, labelMap, movie.title, 1.0);
  if (movie.type) {
    addExactFeature(counts, labelMap, `type:${movie.type}`, movie.type, 1.2);
  }

  // 6. Director & Cast (weight: 0.9 for subtle creator/star affinity)
  if (movie.director) {
    addExactFeature(counts, labelMap, `dir:${movie.director}`, movie.director, 1.1);
  }
  for (const actor of movie.cast || []) {
    addExactFeature(counts, labelMap, `cast:${actor}`, actor, 0.9);
  }

  return counts;
}

/**
 * Computes L2 norm of a sparse vector Map<string, number>.
 */
function vectorNorm(vec) {
  let sumSq = 0;
  for (const val of vec.values()) {
    sumSq += val * val;
  }
  return Math.sqrt(sumSq);
}

/**
 * Normalizes a sparse vector in place or returns a new unit-length vector.
 */
function l2Normalize(vec) {
  const norm = vectorNorm(vec);
  const out = new Map();
  if (norm === 0) return out;
  for (const [k, v] of vec.entries()) {
    out.set(k, v / norm);
  }
  return out;
}

/**
 * Computes Cosine Similarity between two sparse vectors and identifies
 * top contributing shared terms for explainability.
 */
export function computeCosineSimilarity(vecA, vecB, labelMap) {
  if (!vecA || !vecB || vecA.size === 0 || vecB.size === 0) {
    return { score: 0, sharedTerms: [] };
  }

  const normA = vectorNorm(vecA);
  const normB = vectorNorm(vecB);
  if (normA === 0 || normB === 0) {
    return { score: 0, sharedTerms: [] };
  }

  // Iterate over smaller map for speed
  const [smaller, larger] = vecA.size <= vecB.size ? [vecA, vecB] : [vecB, vecA];
  let dot = 0;
  const contributions = [];

  for (const [term, weightSmall] of smaller.entries()) {
    const weightLarge = larger.get(term);
    if (weightLarge !== undefined) {
      const product = weightSmall * weightLarge;
      dot += product;
      contributions.push({
        term,
        label: labelMap?.get(term) || term,
        contribution: product
      });
    }
  }

  const score = Math.min(1, Math.max(0, dot / (normA * normB)));
  contributions.sort((a, b) => b.contribution - a.contribution);

  // Deduplicate display labels nicely
  const seenLabels = new Set();
  const sharedTerms = [];
  for (const item of contributions) {
    const clean = item.label.replace(/_/g, ' ');
    const lower = clean.toLowerCase();
    if (!seenLabels.has(lower)) {
      seenLabels.add(lower);
      sharedTerms.push({
        term: clean,
        weight: Number((item.contribution / (normA * normB)).toFixed(4))
      });
    }
    if (sharedTerms.length >= 6) break;
  }

  return { score, sharedTerms };
}

/**
 * Creates and fits a TF-IDF Cosine Similarity recommender on the provided dataset.
 */
export function createTFIDFRecommender(movies) {
  const N = movies.length;
  const labelMap = new Map();
  const movieMap = new Map();
  const docTermCounts = new Map();
  const df = new Map();

  // Step 1: Extract weighted term counts & document frequencies
  for (const movie of movies) {
    movieMap.set(movie.id, movie);
    const counts = buildMovieTermCounts(movie, labelMap);
    docTermCounts.set(movie.id, counts);

    for (const term of counts.keys()) {
      df.set(term, (df.get(term) || 0) + 1);
    }
  }

  // Step 2: Compute smooth IDF: log((N + 1) / (df + 1)) + 1
  const idf = new Map();
  for (const [term, docFreq] of df.entries()) {
    idf.set(term, Math.log((N + 1) / (docFreq + 1)) + 1);
  }

  // Step 3: Build L2-normalized TF-IDF vector for every movie
  const tfidfVectors = new Map();
  for (const movie of movies) {
    const counts = docTermCounts.get(movie.id);
    const rawVec = new Map();

    for (const [term, count] of counts.entries()) {
      // Sublinear TF: 1 + log(count)
      const tf = 1 + Math.log(count);
      const idfVal = idf.get(term) || 1;
      rawVec.set(term, tf * idfVal);
    }

    tfidfVectors.set(movie.id, l2Normalize(rawVec));
  }

  /**
   * Returns top weighted TF-IDF terms for any movie (useful for AI Inspector).
   */
  function getTopTermsForVector(vec, limit = 8) {
    const items = [];
    const seen = new Set();
    for (const [term, weight] of vec.entries()) {
      const label = (labelMap.get(term) || term).replace(/_/g, ' ');
      const lower = label.toLowerCase();
      if (seen.has(lower)) continue;
      seen.add(lower);
      items.push({ term: label, rawKey: term, weight: Number(weight.toFixed(4)) });
    }
    items.sort((a, b) => b.weight - a.weight);
    return items.slice(0, limit);
  }

  /**
   * Method 1: Recommend similar movies/dramas based on a selected title.
   */
  function recommendSimilar(movieId, topK = 6) {
    const targetVec = tfidfVectors.get(movieId);
    if (!targetVec) return [];

    const scored = [];
    for (const candidate of movies) {
      if (candidate.id === movieId) continue;
      const candVec = tfidfVectors.get(candidate.id);
      const { score, sharedTerms } = computeCosineSimilarity(targetVec, candVec, labelMap);

      scored.push({
        movie: candidate,
        score,
        matchPercent: Math.min(99, Math.max(12, Math.round(score * 100))),
        sharedTerms
      });
    }

    scored.sort((a, b) => b.score - a.score || b.movie.rating - a.movie.rating);
    return scored.slice(0, topK);
  }

  /**
   * Method 2: Personalized recommendations from genres, languages, moods,
   * optional free-text query, and user viewing/shortlist history.
   */
  function recommendPersonalized({
    genres = [],
    languages = [],
    moods = [],
    freeText = '',
    historyIds = [],
    excludeIds = [],
    useHistoryBoost = true,
    topK = 12
  } = {}) {
    const queryCounts = new Map();

    for (const g of genres) {
      addExactFeature(queryCounts, labelMap, `genre:${g}`, g, 3.5);
      addWeightedText(queryCounts, labelMap, g, 1.5);
    }

    for (const lang of languages) {
      addExactFeature(queryCounts, labelMap, `lang:${lang}`, lang, 3.5);
      addWeightedText(queryCounts, labelMap, lang, 1.5);
    }

    for (const moodId of moods) {
      const moodObj = MOOD_MAP.get(moodId);
      if (moodObj) {
        addExactFeature(queryCounts, labelMap, `mood:${moodId}`, moodObj.label, 2.8);
        addWeightedText(queryCounts, labelMap, moodObj.keywords, 1.0);
      }
    }

    if (freeText && freeText.trim()) {
      addWeightedText(queryCounts, labelMap, freeText, 2.5);
    }

    // Build explicit preference TF-IDF vector
    const explicitRaw = new Map();
    for (const [term, count] of queryCounts.entries()) {
      const tf = 1 + Math.log(count);
      const idfVal = idf.get(term) || 1.2;
      explicitRaw.set(term, tf * idfVal);
    }
    const explicitVec = l2Normalize(explicitRaw);

    // Build history centroid vector from shortlisted / recently viewed movies
    const historyVec = new Map();
    const validHistory = (useHistoryBoost ? historyIds : []).filter((id) => tfidfVectors.has(id));
    if (validHistory.length > 0) {
      for (const hid of validHistory) {
        const hv = tfidfVectors.get(hid);
        for (const [term, weight] of hv.entries()) {
          historyVec.set(term, (historyVec.get(term) || 0) + weight / validHistory.length);
        }
      }
    }
    const normalizedHistoryVec = l2Normalize(historyVec);

    // Blend explicit preference vector & history centroid vector
    const combinedRaw = new Map();
    const hasExplicit = explicitVec.size > 0;
    const hasHistory = normalizedHistoryVec.size > 0;

    if (hasExplicit && hasHistory) {
      for (const [t, w] of explicitVec.entries()) {
        combinedRaw.set(t, (combinedRaw.get(t) || 0) + w * 0.72);
      }
      for (const [t, w] of normalizedHistoryVec.entries()) {
        combinedRaw.set(t, (combinedRaw.get(t) || 0) + w * 0.28);
      }
    } else if (hasExplicit) {
      for (const [t, w] of explicitVec.entries()) {
        combinedRaw.set(t, w);
      }
    } else if (hasHistory) {
      for (const [t, w] of normalizedHistoryVec.entries()) {
        combinedRaw.set(t, w);
      }
    } else {
      // Cold-start balanced international discovery vector
      addWeightedText(
        queryCounts,
        labelMap,
        'drama thriller romance mystery family friendship cinema',
        1.5
      );
      for (const [term, count] of queryCounts.entries()) {
        const tf = 1 + Math.log(count);
        combinedRaw.set(term, tf * (idf.get(term) || 1));
      }
    }

    const finalQueryVec = l2Normalize(combinedRaw);
    const excludedSet = new Set(excludeIds);
    const scored = [];

    for (const candidate of movies) {
      if (excludedSet.has(candidate.id)) continue;
      const candVec = tfidfVectors.get(candidate.id);
      const { score, sharedTerms } = computeCosineSimilarity(finalQueryVec, candVec, labelMap);

      scored.push({
        movie: candidate,
        score,
        matchPercent: Math.min(99, Math.max(15, Math.round(score * 100))),
        sharedTerms
      });
    }

    scored.sort((a, b) => b.score - a.score || b.movie.rating - a.movie.rating);
    return {
      results: scored.slice(0, topK),
      queryTopTerms: getTopTermsForVector(finalQueryVec, 10),
      usedHistoryCount: validHistory.length
    };
  }

  return {
    recommendSimilar,
    recommendPersonalized,
    getMovieTopTerms: (movieId, limit = 8) => {
      const vec = tfidfVectors.get(movieId);
      return vec ? getTopTermsForVector(vec, limit) : [];
    },
    getCorpusStats: () => ({
      totalDocuments: N,
      vocabularySize: idf.size,
      avgTermsPerDoc: Math.round(
        Array.from(tfidfVectors.values()).reduce((sum, v) => sum + v.size, 0) / Math.max(1, N)
      )
    })
  };
}
