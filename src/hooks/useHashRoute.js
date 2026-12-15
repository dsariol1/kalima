import { useCallback, useEffect, useState } from 'react';

// Minimal hash router: the URL fragment ("#/books/quran-top500") is the
// source of truth for which screen is shown, so reload, browser back/forward
// and bookmarks work. Hash instead of paths: needs no server rewrites and
// works offline with the Service Worker, which only caches "/".
//
// Routes (English slugs, independent of the UI language):
//   /                                   home
//   /books                              book list
//   /books/:bookId                      book detail
//   /books/:bookId/review               round over the whole book
//   /books/:bookId/units/:unitId/review round over one chapter
//   /books/:bookId/add | /import        add one word | paste a list
//   /today                              today's round of the plan book
//   /verse                              verse of the day
//   /quiz, /settings
//
// history.state carries { depth } (entries inside the app before this one,
// for goBack) and optionally { explorer } (the root explorer overlay, which
// gets its own history entry so the back button closes it).

export function parseRoute(hash) {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  const [a, bookId, c, unitId, e] = parts;
  if (parts.length === 0) return { view: 'home' };
  if (a === 'today' && parts.length === 1) return { view: 'review', today: true };
  if (a === 'verse' && parts.length === 1) return { view: 'verse' };
  if (a === 'quiz' && parts.length === 1) return { view: 'quiz' };
  if (a === 'settings' && parts.length === 1) return { view: 'settings' };
  if (a === 'books') {
    if (parts.length === 1) return { view: 'books' };
    if (parts.length === 2) return { view: 'bookDetail', bookId };
    if (parts.length === 3 && c === 'review') return { view: 'review', bookId };
    if (parts.length === 3 && c === 'add') return { view: 'add', bookId };
    if (parts.length === 3 && c === 'import') return { view: 'bulkAdd', bookId };
    if (parts.length === 5 && c === 'units' && e === 'review') return { view: 'review', bookId, unitId };
  }
  return { view: 'notFound' };
}

export const paths = {
  home: () => '/',
  books: () => '/books',
  book: (bookId) => `/books/${encodeURIComponent(bookId)}`,
  review: (bookId, unitId) => (unitId
    ? `/books/${encodeURIComponent(bookId)}/units/${encodeURIComponent(unitId)}/review`
    : `/books/${encodeURIComponent(bookId)}/review`),
  add: (bookId) => `/books/${encodeURIComponent(bookId)}/add`,
  bulkAdd: (bookId) => `/books/${encodeURIComponent(bookId)}/import`,
  today: () => '/today',
  verse: () => '/verse',
  quiz: () => '/quiz',
  settings: () => '/settings',
};

const depth = () => window.history.state?.depth ?? 0;

const current = () => ({ hash: window.location.hash, explorer: window.history.state?.explorer ?? null });

export function useHashRoute() {
  // `seq` counts screen entries: it changes on every navigate() and whenever
  // back/forward lands on another URL, but not when only the explorer overlay
  // opens or closes — so a running review round is not rebuilt underneath it.
  const [loc, setLoc] = useState(() => ({ ...current(), seq: 0 }));
  const update = useCallback((forceNew = false) => {
    setLoc((prev) => {
      const next = current();
      return { ...next, seq: forceNew || next.hash !== prev.hash ? prev.seq + 1 : prev.seq };
    });
  }, []);

  useEffect(() => {
    const onPop = () => update();
    window.addEventListener('popstate', onPop);
    // Typed or pasted URL with a new hash.
    window.addEventListener('hashchange', onPop);
    return () => {
      window.removeEventListener('popstate', onPop);
      window.removeEventListener('hashchange', onPop);
    };
  }, [update]);

  const navigate = useCallback((path, { replace = false } = {}) => {
    const state = { depth: replace ? depth() : depth() + 1 };
    if (replace) window.history.replaceState(state, '', `#${path}`);
    else window.history.pushState(state, '', `#${path}`);
    update(true);
  }, [update]);

  // In-app back buttons: step back in history when the previous entry is
  // inside the app, otherwise (opened by link or reload) go to the parent.
  const goBack = useCallback((fallbackPath) => {
    if (depth() > 0) window.history.back();
    else navigate(fallbackPath, { replace: true });
  }, [navigate]);

  const openExplorer = useCallback((explorer) => {
    window.history.pushState({ depth: depth() + 1, explorer }, '', window.location.hash || '#/');
    update();
  }, [update]);

  return { route: parseRoute(loc.hash), explorer: loc.explorer, seq: loc.seq, navigate, goBack, openExplorer };
}
