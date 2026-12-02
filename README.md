# CineVerse — Discover Beyond Borders.

An AI-powered international movie and drama recommendation platform built with **React**, **Vite**, **JavaScript**, and **CSS**, featuring a genuine client-side **TF-IDF + Cosine Similarity** recommendation engine.

## Features

- **Genuine Content-Based AI Engine (`src/engine/tfidfRecommender.js`)**:
  - Tokenization, stopword removal, and inflection normalization
  - Weighted feature indexing across **descriptions, genres, languages, countries, moods, directors, and cast**
  - Sublinear Term Frequency (`1 + log(tf)`) & smooth Inverse Document Frequency (`log((N+1)/(df+1)) + 1`)
  - L2-normalized sparse vectors and **Cosine Similarity** scoring with explainable top shared keywords
  - **Two Recommendation Methods**:
    1. **Similar Titles**: Item-to-item Cosine Similarity from any selected movie or drama
    2. **Personalized Taste Vector**: Query vector built from multi-selected genres, languages, moods, custom keywords, and optional Shortlist/History centroid blending
- **International Collections (49 Titles)**:
  - Tamil, Hindi, Korean (K-Dramas & Cinema), Thai, Japanese, Hollywood, and Other International (German, Spanish, French, Persian, Portuguese)
- **Full Streaming Platform Features**:
  - Left sidebar navigation & responsive mobile drawer
  - Welcome banner, Featured spotlight carousel, Trending This Week, Hidden Gems, and Explore By Mood
  - Real-time search bar & Multi-Select Genre Filters (Match ALL / Match ANY)
  - Actor & Actress Search directory with clickable cast filmographies
  - Movie Details modal with Official Trailer player, Ratings & Reviews, and live TF-IDF Similar Recommendations
  - Surprise Me generator, My Shortlist, Recently Viewed, and User Profile preferences persisted in `localStorage`

## Project Structure

```text
cineverse/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── bootstrap.js
    ├── main.jsx
    ├── App.jsx
    ├── components/
    ├── data/moviesDataset.js
    ├── engine/tfidfRecommender.js
    ├── styles/
    └── utils/
```

## Getting Started (Vite + React)

> Requires **Node.js (v18+)** and **npm**.

```bash
npm install
npm run dev
```

To build for production:

```bash
npm run build
npm run preview
```
