import { useState, useEffect, useCallback, useMemo, lazy, Suspense } from 'react';
import { ArrowLeft, Settings as SettingsIcon } from 'lucide-react';
import { buildBookTree, planWeek } from './data/books.js';
import { cardId, countDueFresh, isUnlocked, activeDirections, freshWithinBudget } from './srs/cards.js';
import { loadProgress, loadCustomVocab, addCustomVocab, addCustomVocabMany, exportAll, importAll, getSetting, setSetting, loadVerseLog, saveVerse, reviewsToday, currentStreak, newCardsToday, clearLocalData } from './db/db.js';
import { DEFAULT_RETENTION, setRetention as configureRetention } from './srs/scheduler.js';
import { DEFAULT_NEW_PER_SESSION } from './hooks/useReview.js';
import Dashboard from './components/Dashboard.jsx';
import QuizSession from './components/QuizSession.jsx';
import BookList from './components/BookList.jsx';
import BookDetail from './components/BookDetail.jsx';
import ReviewSession from './components/ReviewSession.jsx';
import AddWord from './components/AddWord.jsx';
import BulkAddWords from './components/BulkAddWords.jsx';
import BackupControls from './components/BackupControls.jsx';
import Settings from './components/Settings.jsx';
import Login from './components/Login.jsx';
import { pb, logout, changePassword, backendEnabled } from './auth/pocketbase.js';
import { useSync } from './hooks/useSync.js';
import { useHashRoute, paths } from './hooks/useHashRoute.js';
import { flushBeforeLogout } from './db/sync.js';
import { LangProvider, DEFAULT_LANG, makeT } from './i18n/i18n.jsx';
import { bookTitle } from './i18n/content.js';
import { verseDoneToday } from './utils/verseExercise.js';
import { C, card, backBtn, FONT, SPACE } from './theme.js';

// Erst beim Öffnen geladen: Explorer und Wurzeldaten brauchen nur wenige.
const RootExplorer = lazy(() => import('./components/RootExplorer.jsx'));
// Ebenso die Übung „Vers des Tages“ samt Versdaten.
const VerseSession = lazy(() => import('./components/VerseSession.jsx'));

// Screens: 'home' (Dashboard mit Lernwerkzeugen) -> 'books' (Karteikarten-Tool)
// -> 'bookDetail' -> 'review' | 'add' | 'bulkAdd'; 'home' -> 'verse' | 'quiz' | 'settings'.
// Which screen is shown comes from the URL (hooks/useHashRoute.js). Loads progress and custom vocab from IndexedDB once, then hands slices to
// each screen.
export default function App() {
  const [progressMap, setProgressMap] = useState(null);
  const [customVocab, setCustomVocab] = useState([]);
  const [harakat, setHarakat] = useState(true);
  // Screen, book and round scope come from the URL. The root explorer is an
  // overlay with its own history entry (explorer = { rootKey, ar } | null):
  // opening it must not unmount a running ReviewSession, or the round's
  // progress would be lost.
  const { route, explorer, seq, navigate, goBack, openExplorer } = useHashRoute();
  const view = route.view;
  const [retention, setRetentionState] = useState(DEFAULT_RETENTION);
  const [newPerSession, setNewPerSession] = useState(DEFAULT_NEW_PER_SESSION);
  // "Nur Erkennen": Produzieren-Karten (Deutsch → Arabisch) komplett aus.
  const [recognitionOnly, setRecognitionOnly] = useState(false);
  // Heute schon eingeführte neue Karten je Richtung — bei jedem Betreten von
  // Startseite, Buch oder Runde aus dem Review-Log geholt, damit das Limit pro
  // Tag statt pro Runde gilt. `seq` = zu welchem Screen-Eintrag der Wert gehört.
  const [newTodayState, setNewTodayState] = useState(null); // { seq, counts }
  const newToday = newTodayState?.counts ?? null;
  const [doneToday, setDoneToday] = useState(0);
  const [streak, setStreak] = useState(0);
  // 'system' | 'light' | 'dark'. 'system' sets no override — color-scheme
  // follows the OS. Applied to <html data-theme>, which pins color-scheme
  // in index.css and so picks the side of every light-dark() token.
  const [theme, setThemeState] = useState('system');
  // Anzeigesprache 'de' | 'en'. Schaltet UI-Chrome UND Bedeutungssprache der
  // Vokabeln (ein Schalter für beides). Persistiert wie theme.
  const [lang, setLangState] = useState(DEFAULT_LANG);
  const [lastBookId, setLastBookId] = useState(null);
  // „Vers des Tages“: bearbeitete Verse und der für heute gewählte Vers.
  const [verseLog, setVerseLog] = useState({});
  const [versePick, setVersePick] = useState(null); // { day, ref }
  // Mit Backend Pflicht-Login: bis ein gültiger Auth-Token da ist, rendert nur
  // der Login-Screen. Ohne Backend (keine VITE_POCKETBASE_URL) gibt es keinen
  // Login, die App läuft rein lokal. pb.authStore ist über Dexie persistiert (auth/pocketbase.js).
  const [authed, setAuthed] = useState(pb.authStore.isValid);

  // Kompletter Zustand aus Dexie. Wird beim Mount geladen und nach einem Sync,
  // der Remote-Änderungen gezogen hat, erneut ausgeführt (onSynced).
  const loadAll = useCallback(async () => {
    const [p, c, r, n, t, h, l, ro, lb, vl, vp] = await Promise.all([
      loadProgress(),
      loadCustomVocab(),
      getSetting('retention', DEFAULT_RETENTION),
      getSetting('newPerSession', DEFAULT_NEW_PER_SESSION),
      getSetting('theme', 'system'),
      getSetting('harakat', true),
      getSetting('lang', DEFAULT_LANG),
      getSetting('recognitionOnly', false),
      getSetting('lastBookId', null),
      loadVerseLog(),
      getSetting('versePick', null),
    ]);
    setVerseLog(vl);
    setVersePick(vp);
    setLastBookId(lb);
    setRecognitionOnly(ro);
    setProgressMap(p);
    setCustomVocab(c);
    setRetentionState(r);
    setNewPerSession(n);
    configureRetention(r);
    setThemeState(t);
    setHarakat(h);
    setLangState(l);
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  // Auth-Zustand an das SDK koppeln (Login, Logout, Token-Ablauf).
  useEffect(() => pb.authStore.onChange(() => setAuthed(pb.authStore.isValid)), []);

  // Hintergrund-Sync, sobald eingeloggt. Zieht Pull Änderungen, lädt loadAll neu.
  const sync = useSync({ enabled: backendEnabled && authed, onSynced: loadAll });

  useEffect(() => {
    if (theme === 'system') {
      delete document.documentElement.dataset.theme;
      // Zwei media-gebundene theme-color-Tags in index.html übernehmen wieder.
      document.querySelectorAll('meta[name="theme-color"][data-override]').forEach((m) => m.remove());
    } else {
      document.documentElement.dataset.theme = theme;
      // Expliziter Override braucht ein eigenes, medienloses Tag — die
      // beiden statischen Tags reagieren nur auf prefers-color-scheme.
      let meta = document.querySelector('meta[name="theme-color"][data-override]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.name = 'theme-color';
        meta.dataset.override = 'true';
        document.head.appendChild(meta);
      }
      meta.content = theme === 'dark' ? '#10201C' : '#F6F8F7';
    }
  }, [theme]);

  const tree = useMemo(() => buildBookTree(customVocab), [customVocab]);

  const allItems = useMemo(() => tree.flatMap((b) => b.units.flatMap((u) => u.items)), [tree]);

  // Today's totals across all books for the dashboard stat card. Same
  // countDueFresh the per-book badges use — no separate due logic.
  const directions = useMemo(() => activeDirections(recognitionOnly), [recognitionOnly]);

  const todayTotals = useMemo(() => {
    if (!progressMap) return { due: 0, fresh: 0 };
    return countDueFresh(allItems, progressMap, directions);
  }, [allItems, progressMap, directions]);

  // Gleiches Gating wie QuizSession: Recognition-Karte mindestens einmal
  // bewertet. Nur fürs Dashboard-Badge — die Quiz-Logik selbst bleibt dort.
  const quizPoolSize = useMemo(() => {
    if (!progressMap) return 0;
    return allItems.filter((v) => isUnlocked('production', progressMap[cardId(v.id, 'recognition')])).length;
  }, [allItems, progressMap]);

  // Ring + Streak bei jeder Rückkehr auf die Startseite neu laden — nach
  // einer Review-Runde wären die Mount-Werte sonst eingefroren.
  useEffect(() => {
    if (view !== 'home') return;
    (async () => {
      const [d, s] = await Promise.all([reviewsToday(), currentStreak()]);
      setDoneToday(d);
      setStreak(s);
    })();
  }, [view]);

  // Book with a learning plan (Quran Top 500): the dashboard shows today's
  // round for it and starts it directly (/today), without the book list.
  const planBook = useMemo(() => tree.find((b) => b.plan) || null, [tree]);

  const selectedBookId = route.today ? planBook?.id : route.bookId;
  const selectedBook = useMemo(
    () => tree.find((b) => b.id === selectedBookId) || null,
    [tree, selectedBookId]
  );
  const scopeBookId = view === 'review' ? selectedBook?.id : undefined;

  // Zuletzt geöffnetes Buch merken; die Bücherliste zeigt es oben. Ohne
  // Verlauf steht das Buch des Lernplans oben.
  const openedBookId = (view === 'bookDetail' || view === 'review') ? selectedBook?.id : undefined;
  useEffect(() => {
    if (!openedBookId || openedBookId === lastBookId) return;
    setLastBookId(openedBookId);
    setSetting('lastBookId', openedBookId);
  }, [openedBookId, lastBookId]);
  const booksInOrder = useMemo(() => {
    const topId = lastBookId ?? planBook?.id;
    const top = tree.find((b) => b.id === topId);
    return top ? [top, ...tree.filter((b) => b !== top)] : tree;
  }, [tree, lastBookId, planBook]);
  const scope = useMemo(
    () => (scopeBookId ? { bookId: scopeBookId, unitId: route.unitId, fromHome: !!route.today } : null),
    [scopeBookId, route.unitId, route.today]
  );

  // Unknown URL, book or chapter: back to the start page.
  const unknownUnit = route.unitId && selectedBook && !selectedBook.units.some((u) => u.id === route.unitId);
  const routeInvalid = progressMap !== null
    && (view === 'notFound' || (selectedBookId !== undefined && !selectedBook) || unknownUnit);
  useEffect(() => {
    if (routeInvalid) navigate(paths.home(), { replace: true });
  }, [routeInvalid, navigate]);

  // `cardId` is the composite `${vocabId}::${direction}` key from useReview/db.
  const handleProgressChange = useCallback((cardId, card) => {
    setProgressMap((m) => ({ ...m, [cardId]: { id: cardId, ...card } }));
  }, []);

  // Remaining new-card budget per direction for today — the book screen shows
  // what a round would really introduce, not every unseen card. Reloaded on
  // each visit, since a round or a sync may have used part of it.
  // A review round only starts once the count for this very entry is loaded
  // (see render below), so it never uses a stale budget.
  useEffect(() => {
    if (view !== 'bookDetail' && view !== 'home' && view !== 'review') return;
    let cancelled = false;
    newCardsToday().then((counts) => { if (!cancelled) setNewTodayState({ seq, counts }); });
    return () => { cancelled = true; };
  }, [view, seq]);

  const newBudget = useMemo(() => newToday && {
    recognition: Math.max(0, newPerSession - (newToday.recognition || 0)),
    production: Math.max(0, newPerSession - (newToday.production || 0)),
  }, [newToday, newPerSession]);

  const todayPlan = useMemo(() => {
    if (!planBook || !progressMap) return null;
    const counts = countDueFresh(planBook.units.flatMap((u) => u.items), progressMap, directions);
    return {
      book: planBook,
      due: counts.due,
      fresh: newBudget ? freshWithinBudget(counts, newBudget, directions) : null,
      week: planWeek(planBook),
      weeks: planBook.units.length,
    };
  }, [planBook, progressMap, directions, newBudget]);

  // Each screen change starts at the top, not at the previous scroll position.
  useEffect(() => { window.scrollTo(0, 0); }, [seq]);

  // Abmelden: erst letzte Änderungen hochladen, dann bestätigen lassen, dann
  // lokale Kontodaten löschen — sonst sähe (und migrierte) das nächste Konto
  // auf diesem Gerät die Daten dieses Kontos.
  const handleLogout = useCallback(async () => {
    const pending = await flushBeforeLogout();
    const { t: tl } = makeT(lang);
    const msg = pending > 0
      ? tl('settings.logoutConfirmUnsynced', { count: pending })
      : tl('settings.logoutConfirm');
    if (!window.confirm(msg)) return;
    await clearLocalData();
    logout();
    navigate(paths.home(), { replace: true });
    await loadAll();
  }, [lang, loadAll, navigate]);

  const startReview = useCallback((s) => navigate(paths.review(s.bookId, s.unitId)), [navigate]);

  // Einstieg in den Wurzel-Explorer, wahlweise von einer Flashcard aus
  // zentriert auf deren Wurzel + Wort (rootKey/ar — Prototyp kennt nur vier
  // Wurzeln, trifft eine Karte keine davon, zeigt der Explorer seinen
  // Standard-Einstieg). Öffnet als Overlay, kein View-Wechsel.
  const openRootExplorer = useCallback((rootKey = null, ar = null) => {
    openExplorer({ rootKey, ar });
  }, [openExplorer]);

  const learnWordFromExplorer = useCallback(async (entry) => {
    await addCustomVocab(entry);
    setCustomVocab((v) => [...v, entry]);
  }, []);

  const scopeLabel = useMemo(() => {
    if (!scope) return '';
    const book = tree.find((b) => b.id === scope.bookId);
    if (!book) return '';
    // The back button already names the book; the label adds only the chapter
    // (or the book, when the back button leads to the start page).
    if (scope.unitId) {
      const u = book.units.find((x) => x.id === scope.unitId);
      return (lang === 'en' ? (u?.titleEn ?? u?.titleDe) : u?.titleDe) || '';
    }
    return scope.fromHome ? bookTitle(book, lang) : '';
  }, [scope, tree, lang]);

  const saveWord = useCallback(async (entry) => {
    await addCustomVocab(entry);
    setCustomVocab((v) => [...v, entry]);
    goBack(paths.book(selectedBookId));
  }, [goBack, selectedBookId]);

  const saveBulkWords = useCallback(async (entries) => {
    await addCustomVocabMany(entries);
    setCustomVocab((v) => [...v, ...entries]);
    goBack(paths.book(selectedBookId));
  }, [goBack, selectedBookId]);

  const handleExport = useCallback(async () => {
    const data = await exportAll();
    const stamp = new Date().toISOString().slice(0, 10);
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fusha-vocab-backup-${stamp}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  const handleImport = useCallback(async (file) => {
    const payload = JSON.parse(await file.text());
    const counts = await importAll(payload);
    const [p, c, vl, vp] = await Promise.all([
      loadProgress(), loadCustomVocab(), loadVerseLog(), getSetting('versePick', null),
    ]);
    setProgressMap(p);
    setCustomVocab(c);
    setVerseLog(vl);
    setVersePick(vp);
    return counts;
  }, []);

  const handleRetentionChange = useCallback((r) => {
    setRetentionState(r);
    configureRetention(r);
    setSetting('retention', r);
  }, []);

  const handleNewPerSessionChange = useCallback((n) => {
    setNewPerSession(n);
    setSetting('newPerSession', n);
  }, []);

  const handleRecognitionOnlyChange = useCallback((v) => {
    setRecognitionOnly(v);
    setSetting('recognitionOnly', v);
  }, []);

  const handleVersePick = useCallback((pick) => {
    setVersePick(pick);
    setSetting('versePick', pick);
  }, []);

  const handleVerseDone = useCallback((ref, entry) => {
    setVerseLog((log) => ({ ...log, [ref]: entry }));
    saveVerse(ref, entry);
  }, []);

  const handleThemeChange = useCallback((t) => {
    setThemeState(t);
    setSetting('theme', t);
  }, []);

  const handleLangChange = useCallback((l) => {
    setLangState(l);
    setSetting('lang', l);
  }, []);

  const handleHarakatChange = useCallback(() => {
    setHarakat((h) => {
      setSetting('harakat', !h);
      return !h;
    });
  }, []);

  // Pflicht-Gate (nur mit Backend): ohne Anmeldung nichts als der Login-Screen.
  // Steht bewusst vor dem Lade-Guard. Ohne Backend gibt es nur den lokalen Pfad.
  const { t } = makeT(lang);

  if (backendEnabled && !authed) {
    return <LangProvider lang={lang}><Login /></LangProvider>;
  }

  if (progressMap === null) {
    return <AppSkeleton />;
  }

  return (
    <LangProvider lang={lang}>
    <div style={{
      fontFamily: 'Inter Variable, sans-serif', backgroundColor: C.bg, minHeight: '100dvh',
      color: C.text, padding: '1.5rem 1rem 3rem',
      // Review füllt die Bildschirmhöhe: Karte wächst, Bewertung sitzt unten.
      ...(view === 'review' && { display: 'flex', flexDirection: 'column' }),
    }}>
      <div style={{
        maxWidth: 560, margin: '0 auto',
        ...(view === 'review' && { width: '100%', flex: 1, display: 'flex', flexDirection: 'column' }),
      }}>
        <header style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          borderBottom: `1px solid ${C.border}`, paddingBottom: '0.85rem', marginBottom: '1.5rem',
        }}>
          {/* Text-Wortmarke in der Display-Schrift der Begrüßung; das
              goldene Plus ist das Markenzeichen. */}
          <div style={{ fontFamily: 'Fraunces Variable, serif', fontSize: FONT.h2, fontWeight: 700, color: C.text, lineHeight: 1 }}>
            Kalima<span style={{ color: C.gold }}>+</span>
          </div>
          {/* Harakat toggle only matters while a word is being quizzed. */}
          {view === 'review' && (
            <button
              onClick={handleHarakatChange}
              aria-pressed={harakat}
              style={{
                fontFamily: 'inherit', fontSize: FONT.xs, fontWeight: 500,
                background: harakat ? C.primarySoft : 'transparent',
                border: `1px solid ${harakat ? C.primary : C.border}`, borderRadius: 999, padding: '6px 12px',
                color: harakat ? C.primary : C.textSoft, cursor: 'pointer', minHeight: 32,
              }}
            >
              {harakat ? t('header.harakatOn') : t('header.harakatOff')}
            </button>
          )}
          {view === 'home' && (
            <button
              onClick={() => navigate(paths.settings())}
              aria-label={t('header.settingsAria')}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                width: 34, height: 34, borderRadius: 999, background: 'transparent',
                border: 'none', color: C.textSoft, cursor: 'pointer',
              }}
            >
              <SettingsIcon size={19} />
            </button>
          )}
        </header>

        {view === 'home' && (
          <Dashboard
            todayTotals={todayTotals}
            doneToday={doneToday}
            streak={streak}
            quizPoolSize={quizPoolSize}
            todayPlan={todayPlan}
            verseDone={verseDoneToday(verseLog)}
            onOpenVerse={() => navigate(paths.verse())}
            onStartToday={() => navigate(paths.today())}
            onOpenFlashcards={() => navigate(paths.books())}
            onOpenQuiz={() => navigate(paths.quiz())}
            onOpenExplorer={() => openRootExplorer()}
          />
        )}

        {view === 'books' && (
          <>
            <button onClick={() => goBack(paths.home())} style={{ ...backBtn, marginBottom: '1rem' }}>
              <ArrowLeft size={15} /> {t('common.start')}
            </button>
            <div style={{ fontSize: FONT.sm, fontWeight: 500, color: C.textSoft, marginBottom: SPACE.sm }}>{t('nav.books')}</div>
            <BookList
              tree={booksInOrder}
              progressMap={progressMap}
              directions={directions}
              onSelectBook={(bookId) => navigate(paths.book(bookId))}
            />
          </>
        )}

        {view === 'quiz' && (
          <QuizSession
            allItems={allItems}
            progressMap={progressMap}
            recognitionOnly={recognitionOnly}
            onExit={() => goBack(paths.home())}
            onGoFlashcards={() => navigate(paths.books())}
          />
        )}

        {view === 'verse' && (
          <Suspense fallback={null}>
            <VerseSession
              progressMap={progressMap}
              log={verseLog}
              pick={versePick}
              onPick={handleVersePick}
              onDone={handleVerseDone}
              onExit={() => goBack(paths.home())}
            />
          </Suspense>
        )}

        {view === 'settings' && (
          <>
            <button onClick={() => goBack(paths.home())} style={{ ...backBtn, marginBottom: '1rem' }}>
              <ArrowLeft size={15} /> {t('common.start')}
            </button>
            <div style={{ ...card, padding: '1.25rem' }}>
              <h2 style={{ fontFamily: 'Fraunces Variable, serif', fontSize: FONT.xl, fontWeight: 600, margin: '0 0 0.5rem' }}>
                {t('settings.heading')}
              </h2>
              <Settings
                retention={retention}
                newPerSession={newPerSession}
                recognitionOnly={recognitionOnly}
                onRecognitionOnlyChange={handleRecognitionOnlyChange}
                theme={theme}
                lang={lang}
                onRetentionChange={handleRetentionChange}
                onNewPerSessionChange={handleNewPerSessionChange}
                onThemeChange={handleThemeChange}
                onLangChange={handleLangChange}
                syncStatus={sync.status}
                lastSyncedAt={sync.lastSyncedAt}
                userEmail={pb.authStore.record?.email}
                onLogout={backendEnabled ? handleLogout : undefined}
                onChangePassword={backendEnabled && pb.authStore.isValid ? changePassword : undefined}
              />
              <BackupControls onExport={handleExport} onImport={handleImport} />
            </div>
          </>
        )}

        {view === 'bookDetail' && selectedBook && (
          <BookDetail
            book={selectedBook}
            progressMap={progressMap}
            directions={directions}
            newBudget={newBudget}
            onStart={startReview}
            onAddWord={() => navigate(paths.add(selectedBook.id))}
            onBulkAddWords={() => navigate(paths.bulkAdd(selectedBook.id))}
            onBack={() => goBack(paths.books())}
          />
        )}

        {view === 'review' && scope && newTodayState?.seq === seq && (
          <ReviewSession
            key={seq}
            scope={scope}
            scopeLabel={scopeLabel}
            exitLabel={scope.fromHome ? t('common.start') : selectedBook ? bookTitle(selectedBook, lang) : t('common.book')}
            doneLabel={scope.fromHome ? t('quiz.toHome') : t('review.backToBook')}
            progressMap={progressMap}
            customVocab={customVocab}
            harakat={harakat}
            newPerSession={newPerSession}
            newToday={newToday}
            directions={directions}
            onProgressChange={handleProgressChange}
            onExit={() => goBack(scope.fromHome ? paths.home() : paths.book(scope.bookId))}
            onExploreRoot={openRootExplorer}
            nextStep={scope.fromHome && !verseDoneToday(verseLog)
              ? { label: t('verse.afterRound'), onClick: () => navigate(paths.verse(), { replace: true }) }
              : undefined}
          />
        )}

        {view === 'add' && (
          <AddWord
            bookId={selectedBookId}
            units={selectedBook ? selectedBook.units : []}
            exitLabel={selectedBook ? bookTitle(selectedBook, lang) : t('common.book')}
            onSave={saveWord}
            onCancel={() => goBack(paths.book(selectedBookId))}
          />
        )}

        {view === 'bulkAdd' && (
          <BulkAddWords
            bookId={selectedBookId}
            units={selectedBook ? selectedBook.units : []}
            exitLabel={selectedBook ? bookTitle(selectedBook, lang) : t('common.book')}
            onSave={saveBulkWords}
            onCancel={() => goBack(paths.book(selectedBookId))}
          />
        )}
      </div>

      {/* Overlay statt View — läuft eine Review-Session, bleibt sie beim
          Öffnen des Explorers gemountet und macht beim Schliessen genau
          dort weiter. Breitere Bühne (1080) als der Rest der App: der
          Explorer nutzt auf Desktop ein Zwei-Spalten-Layout. */}
      {explorer && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 20, overflowY: 'auto',
          backgroundColor: C.bg, fontFamily: 'Inter Variable, sans-serif', color: C.text,
          padding: '1.5rem 1.5rem 3rem',
        }}>
          <div style={{ maxWidth: 1080, margin: '0 auto' }}>
            <Suspense fallback={null}>
              <RootExplorer
                initialRootKey={explorer.rootKey}
                initialCenterAr={explorer.ar}
                customVocab={customVocab}
                onLearnWord={learnWordFromExplorer}
                onBack={() => window.history.back()}
              />
            </Suspense>
          </div>
        </div>
      )}
    </div>
    </LangProvider>
  );
}

// Platzhalter in Form der Startseite (Titel + Statkarte + zwei Tool-Karten),
// solange loadAll() noch läuft — reserviert das Layout, damit beim
// Nachladen nichts springt (CLS), statt nur "Lade …" zu zeigen.
function SkeletonBlock({ style }) {
  return <div className="skeleton-pulse" style={{ backgroundColor: C.surfaceMuted, borderRadius: 8, ...style }} />;
}

function AppSkeleton() {
  return (
    <div style={{
      fontFamily: 'Inter Variable, sans-serif', backgroundColor: C.bg, minHeight: '100vh',
      padding: '1.5rem 1rem 3rem',
    }}>
      <div style={{ maxWidth: 560, margin: '0 auto' }}>
        <div style={{
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          borderBottom: `1px solid ${C.border}`, paddingBottom: '0.85rem', marginBottom: '1.5rem',
        }}>
          <div style={{ fontFamily: 'Fraunces Variable, serif', fontSize: FONT.h2, fontWeight: 700, color: C.textSoft, lineHeight: 1 }}>
            Kalima+
          </div>
        </div>
        <SkeletonBlock style={{ width: 160, height: 28, marginBottom: SPACE.lg }} />
        <SkeletonBlock style={{ ...card, height: 88, marginBottom: SPACE.xl, boxShadow: 'none' }} />
        <SkeletonBlock style={{ width: 100, height: 14, marginBottom: SPACE.sm }} />
        <SkeletonBlock style={{ ...card, height: 74, marginBottom: SPACE.md, boxShadow: 'none' }} />
        <SkeletonBlock style={{ ...card, height: 74, boxShadow: 'none' }} />
      </div>
    </div>
  );
}
