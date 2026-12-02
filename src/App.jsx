import React, { useState, useMemo, useCallback, useRef } from 'react';
import { MOVIES_DATASET } from './data/moviesDataset.js';
import { createTFIDFRecommender } from './engine/tfidfRecommender.js';
import {
  DEFAULT_PROFILE,
  loadShortlist,
  saveShortlist,
  loadRecentlyViewed,
  saveRecentlyViewed,
  loadReviews,
  saveReviews,
  loadProfile,
  saveProfile,
  resetAllUserData
} from './utils/storage.js';
import { Sidebar } from './components/Sidebar.js';
import { HeaderBar } from './components/HeaderBar.js';
import { HomeView } from './components/HomeView.js';
import { AIRecommenderView } from './components/AIRecommenderView.js';
import { MoodExplorerView } from './components/MoodExplorerView.js';
import { BrowseView } from './components/BrowseView.js';
import { ActorsView } from './components/ActorsView.js';
import { CollectionsView } from './components/CollectionsView.js';
import { SurpriseMeView } from './components/SurpriseMeView.js';
import {
  TrendingView,
  HiddenGemsView,
  ShortlistView,
  RecentlyViewedView,
  ProfileView
} from './components/LibraryViews.js';
import { MovieDetailsModal } from './components/MovieDetailsModal.js';

export default function App() {
  const [activeView, setActiveView] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Cross-view deep-link state
  const [aiMode, setAiMode] = useState('similar');
  const [aiSeedMovieId, setAiSeedMovieId] = useState(MOVIES_DATASET[0]?.id || null);
  const [selectedMoodId, setSelectedMoodId] = useState('heartwarming');
  const [selectedCollectionId, setSelectedCollectionId] = useState('tamil');
  const [actorSearchQuery, setActorSearchQuery] = useState('');
  const [surprisePick, setSurprisePick] = useState(null);

  // Modal state
  const [modalMovie, setModalMovie] = useState(null);
  const [modalShowTrailer, setModalShowTrailer] = useState(false);

  // LocalStorage-backed user state
  const [shortlistIds, setShortlistIds] = useState(() => loadShortlist());
  const [recentEntries, setRecentEntries] = useState(() => loadRecentlyViewed());
  const [reviews, setReviews] = useState(() => loadReviews());
  const [profile, setProfile] = useState(() => loadProfile());

  // Toast feedback
  const [toastMessage, setToastMessage] = useState('');
  const [profileVersion, setProfileVersion] = useState(0);
  const toastTimerRef = useRef(null);

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage('');
    }, 2600);
  }, []);

  // Build TF-IDF + Cosine Similarity recommender once for the dataset
  const recommender = useMemo(() => createTFIDFRecommender(MOVIES_DATASET), []);
  const corpusStats = useMemo(() => recommender.getCorpusStats(), [recommender]);

  const shortlistSet = useMemo(() => new Set(shortlistIds), [shortlistIds]);
  const recentIds = useMemo(() => recentEntries.map((r) => r.id), [recentEntries]);

  const totalReviewsCount = useMemo(
    () => Object.values(reviews).reduce((sum, list) => sum + (Array.isArray(list) ? list.length : 0), 0),
    [reviews]
  );

  const getEffectiveRating = useCallback(
    (movie) => {
      const movieReviews = reviews[movie.id];
      if (!movieReviews || movieReviews.length === 0) return movie.rating;
      const userSumTenScale = movieReviews.reduce((acc, r) => acc + Number(r.rating || 5) * 2, 0);
      return Number(((movie.rating * 4 + userSumTenScale) / (4 + movieReviews.length)).toFixed(1));
    },
    [reviews]
  );

  const navigateTo = useCallback((view) => {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const recordRecentlyViewed = useCallback((movieId) => {
    setRecentEntries((prev) => {
      const filtered = prev.filter((item) => item.id !== movieId);
      const next = [{ id: movieId, viewedAt: new Date().toISOString() }, ...filtered].slice(0, 24);
      saveRecentlyViewed(next);
      return next;
    });
  }, []);

  const handleOpenDetails = useCallback(
    (movie, showTrailer = false) => {
      if (!movie) return;
      setModalMovie(movie);
      setModalShowTrailer(Boolean(showTrailer));
      recordRecentlyViewed(movie.id);
    },
    [recordRecentlyViewed]
  );

  const handleToggleShortlist = useCallback(
    (movieId) => {
      const movie = MOVIES_DATASET.find((m) => m.id === movieId);
      setShortlistIds((prev) => {
        const exists = prev.includes(movieId);
        const next = exists ? prev.filter((id) => id !== movieId) : [movieId, ...prev];
        saveShortlist(next);
        showToast(
          exists
            ? `Removed "${movie?.title || 'Title'}" from My Shortlist`
            : `Added "${movie?.title || 'Title'}" to My Shortlist`
        );
        return next;
      });
    },
    [showToast]
  );

  const handleFindSimilar = useCallback(
    (movie) => {
      if (!movie) return;
      setAiSeedMovieId(movie.id);
      setAiMode('similar');
      navigateTo('ai-recommender');
    },
    [navigateTo]
  );

  const handleSelectMood = useCallback(
    (moodId) => {
      setSelectedMoodId(moodId);
      navigateTo('moods');
    },
    [navigateTo]
  );

  const handleOpenCollection = useCallback(
    (collectionId) => {
      setSelectedCollectionId(collectionId);
      navigateTo('collections');
    },
    [navigateTo]
  );

  const handleSelectActor = useCallback(
    (actorName) => {
      setActorSearchQuery(actorName);
      navigateTo('actors');
    },
    [navigateTo]
  );

  const handleOpenSurprise = useCallback(() => {
    const randomPick = MOVIES_DATASET[Math.floor(Math.random() * MOVIES_DATASET.length)];
    setSurprisePick(randomPick);
    navigateTo('surprise');
  }, [navigateTo]);

  const handleAddReview = useCallback(
    (movieId, reviewObj) => {
      setReviews((prev) => {
        const existing = prev[movieId] || [];
        const next = { ...prev, [movieId]: [reviewObj, ...existing] };
        saveReviews(next);
        return next;
      });
      showToast('Review published!');
    },
    [showToast]
  );

  const handleDeleteReview = useCallback(
    (movieId, reviewId) => {
      setReviews((prev) => {
        const existing = prev[movieId] || [];
        const next = { ...prev, [movieId]: existing.filter((r) => r.id !== reviewId) };
        saveReviews(next);
        return next;
      });
      showToast('Review deleted');
    },
    [showToast]
  );

  const handleClearShortlist = useCallback(() => {
    setShortlistIds([]);
    saveShortlist([]);
    showToast('Shortlist cleared');
  }, [showToast]);

  const handleClearRecent = useCallback(() => {
    setRecentEntries([]);
    saveRecentlyViewed([]);
    showToast('Viewing history cleared');
  }, [showToast]);

  const handleSaveProfile = useCallback(
    (updatedProfile) => {
      setProfile(updatedProfile);
      saveProfile(updatedProfile);
      showToast('Profile preferences saved!');
    },
    [showToast]
  );

  const handleResetAllData = useCallback(() => {
    resetAllUserData();
    const freshShortlist = loadShortlist();
    setShortlistIds(freshShortlist);
    setRecentEntries([]);
    setReviews({});
    setProfile({ ...DEFAULT_PROFILE });
    setProfileVersion((v) => v + 1);
    showToast('All local CineVerse data reset to defaults');
  }, [showToast]);

  const renderActiveView = () => {
    switch (activeView) {
      case 'home':
        return (
          <HomeView
            movies={MOVIES_DATASET}
            recommender={recommender}
            profile={profile}
            shortlistIds={shortlistIds}
            shortlistSet={shortlistSet}
            recentIds={recentIds}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onToggleShortlist={handleToggleShortlist}
            onOpenDetails={handleOpenDetails}
            onFindSimilar={handleFindSimilar}
            onNavigate={navigateTo}
            onSelectMood={handleSelectMood}
            onOpenCollection={handleOpenCollection}
            onOpenSurprise={handleOpenSurprise}
            getEffectiveRating={getEffectiveRating}
          />
        );
      case 'ai-recommender':
        return (
          <AIRecommenderView
            movies={MOVIES_DATASET}
            recommender={recommender}
            initialMode={aiMode}
            initialMovieId={aiSeedMovieId}
            profile={profile}
            shortlistIds={shortlistIds}
            recentIds={recentIds}
            shortlistSet={shortlistSet}
            onToggleShortlist={handleToggleShortlist}
            onOpenDetails={handleOpenDetails}
            getEffectiveRating={getEffectiveRating}
          />
        );
      case 'moods':
        return (
          <MoodExplorerView
            recommender={recommender}
            initialMoodId={selectedMoodId}
            shortlistSet={shortlistSet}
            onToggleShortlist={handleToggleShortlist}
            onOpenDetails={handleOpenDetails}
            onFindSimilar={handleFindSimilar}
            getEffectiveRating={getEffectiveRating}
          />
        );
      case 'browse':
        return (
          <BrowseView
            movies={MOVIES_DATASET}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            shortlistSet={shortlistSet}
            onToggleShortlist={handleToggleShortlist}
            onOpenDetails={handleOpenDetails}
            onFindSimilar={handleFindSimilar}
            getEffectiveRating={getEffectiveRating}
          />
        );
      case 'actors':
        return (
          <ActorsView
            movies={MOVIES_DATASET}
            initialActorQuery={actorSearchQuery}
            shortlistSet={shortlistSet}
            onToggleShortlist={handleToggleShortlist}
            onOpenDetails={handleOpenDetails}
            onFindSimilar={handleFindSimilar}
            getEffectiveRating={getEffectiveRating}
          />
        );
      case 'collections':
        return (
          <CollectionsView
            movies={MOVIES_DATASET}
            initialCollectionId={selectedCollectionId}
            shortlistSet={shortlistSet}
            onToggleShortlist={handleToggleShortlist}
            onOpenDetails={handleOpenDetails}
            onFindSimilar={handleFindSimilar}
            getEffectiveRating={getEffectiveRating}
          />
        );
      case 'trending':
        return (
          <TrendingView
            movies={MOVIES_DATASET}
            shortlistSet={shortlistSet}
            onToggleShortlist={handleToggleShortlist}
            onOpenDetails={handleOpenDetails}
            onFindSimilar={handleFindSimilar}
            getEffectiveRating={getEffectiveRating}
          />
        );
      case 'hidden-gems':
        return (
          <HiddenGemsView
            movies={MOVIES_DATASET}
            shortlistSet={shortlistSet}
            onToggleShortlist={handleToggleShortlist}
            onOpenDetails={handleOpenDetails}
            onFindSimilar={handleFindSimilar}
            getEffectiveRating={getEffectiveRating}
          />
        );
      case 'surprise':
        return (
          <SurpriseMeView
            movies={MOVIES_DATASET}
            recommender={recommender}
            initialPick={surprisePick}
            shortlistSet={shortlistSet}
            onToggleShortlist={handleToggleShortlist}
            onOpenDetails={handleOpenDetails}
            onFindSimilar={handleFindSimilar}
            getEffectiveRating={getEffectiveRating}
          />
        );
      case 'shortlist':
        return (
          <ShortlistView
            movies={MOVIES_DATASET}
            shortlistIds={shortlistIds}
            shortlistSet={shortlistSet}
            onToggleShortlist={handleToggleShortlist}
            onOpenDetails={handleOpenDetails}
            onFindSimilar={handleFindSimilar}
            onClearShortlist={handleClearShortlist}
            onNavigate={navigateTo}
            getEffectiveRating={getEffectiveRating}
          />
        );
      case 'recent':
        return (
          <RecentlyViewedView
            movies={MOVIES_DATASET}
            recentEntries={recentEntries}
            shortlistSet={shortlistSet}
            onToggleShortlist={handleToggleShortlist}
            onOpenDetails={handleOpenDetails}
            onFindSimilar={handleFindSimilar}
            onClearRecent={handleClearRecent}
            onNavigate={navigateTo}
            getEffectiveRating={getEffectiveRating}
          />
        );
      case 'profile':
        return (
          <ProfileView
            key={profileVersion}
            profile={profile}
            onSaveProfile={handleSaveProfile}
            onResetAllData={handleResetAllData}
            shortlistCount={shortlistIds.length}
            recentCount={recentEntries.length}
            totalReviewsCount={totalReviewsCount}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="app-shell">
      <Sidebar
        activeView={activeView}
        onNavigate={navigateTo}
        shortlistCount={shortlistIds.length}
        recentCount={recentEntries.length}
        corpusStats={corpusStats}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="main-wrapper">
        <HeaderBar
          movies={MOVIES_DATASET}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onSelectMovie={(m) => handleOpenDetails(m, false)}
          onSelectActor={handleSelectActor}
          onOpenSurprise={handleOpenSurprise}
          onNavigate={navigateTo}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          profile={profile}
        />

        <main className="page-content">{renderActiveView()}</main>
      </div>

      {modalMovie && (
        <MovieDetailsModal
          movie={modalMovie}
          initialShowTrailer={modalShowTrailer}
          recommender={recommender}
          shortlistSet={shortlistSet}
          onToggleShortlist={handleToggleShortlist}
          onClose={() => setModalMovie(null)}
          onSelectMovie={(m) => handleOpenDetails(m, false)}
          onSelectActor={handleSelectActor}
          onOpenAILabWithMovie={handleFindSimilar}
          reviews={reviews}
          onAddReview={handleAddReview}
          onDeleteReview={handleDeleteReview}
          profileName={profile.name}
          getEffectiveRating={getEffectiveRating}
        />
      )}

      {toastMessage && (
        <div className="toast-banner" role="status" aria-live="polite">
          <span>✨</span>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
