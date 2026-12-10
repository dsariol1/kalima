import { useMemo } from 'react';
import { ArrowLeft, BookOpen, Plus, Play, ListPlus } from 'lucide-react';
import { countDueFresh, countStarted, freshWithinBudget } from '../srs/cards.js';
import { planWeek, planWeekStart } from '../data/books.js';
import { useT, useLang } from '../i18n/i18n.jsx';
import { C, card, linkBtn, backBtn, pill, FONT, SPACE } from '../theme.js';
import BookHeader from './BookHeader.jsx';

// One book's chapters and actions — reached from BookList. "Ganzes Buch
// üben" and each chapter row hand a scope off to ReviewSession via onStart.
export default function BookDetail({ book, progressMap, directions, newBudget, onStart, onAddWord, onBulkAddWords, onBack }) {
  const { t } = useT();
  const lang = useLang();
  const unitTitle = (u) => (lang === 'en' ? (u.titleEn ?? u.titleDe) : u.titleDe);
  const bookItems = useMemo(() => book.units.flatMap((u) => u.items), [book]);
  const bookCounts = useMemo(() => countDueFresh(bookItems, progressMap, directions), [bookItems, progressMap, directions]);
  // New cards a round would actually introduce today (daily limit per
  // direction), not all unseen cards in the book. Null until the budget is
  // loaded — then the plain total is shown.
  const freshToday = newBudget ? freshWithinBudget(bookCounts, newBudget, directions) : null;
  // Learning plan: chapter i is week i+1. Before the start, week 1 is marked
  // with its start date; afterwards the current week.
  const week = planWeek(book);
  const markWeek = week === null ? null : Math.max(week, 1);
  const startDate = week === 0
    ? planWeekStart(book, 1).toLocaleDateString(lang === 'en' ? 'en-GB' : 'de-CH', { day: 'numeric', month: 'numeric' })
    : null;

  return (
    <div>
      <button onClick={onBack} style={{ ...backBtn, marginBottom: 14 }}>
        <ArrowLeft size={15} /> {t('nav.books')}
      </button>

      <div style={{ ...card, padding: '1rem 1.25rem' }}>
        <BookHeader book={book} />

        <button
          onClick={() => onStart({ bookId: book.id })}
          style={{
            marginTop: 12, width: '100%', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', columnGap: 8, rowGap: 2,
            background: book.accent, color: C.onPrimary, border: 'none', borderRadius: 10,
            padding: '9px 14px', cursor: 'pointer', fontFamily: 'inherit', fontSize: FONT.base, fontWeight: 500,
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap' }}>
            <BookOpen size={15} />
            {t('bookDetail.wholeBook')}
          </span>
          {freshToday !== null ? (
            <span style={{ opacity: 0.85, fontWeight: 400, whiteSpace: 'nowrap' }}>{t('bookDetail.wholeBookCountsToday', { due: bookCounts.due, fresh: freshToday })}</span>
          ) : (bookCounts.due > 0 || bookCounts.fresh > 0) && (
            <span style={{ opacity: 0.85, fontWeight: 400 }}>{t('bookDetail.wholeBookCounts', { due: bookCounts.due, fresh: bookCounts.fresh })}</span>
          )}
        </button>

        <div style={{ marginTop: SPACE.md, display: 'flex', flexDirection: 'column', gap: 6 }}>
          {book.units.map((u, i) => {
            const uc = countDueFresh(u.items, progressMap, directions);
            const current = markWeek === i + 1;
            return (
              <button
                key={u.id}
                onClick={() => onStart({ bookId: book.id, unitId: u.id })}
                aria-label={t('bookDetail.unitPracticeAria', { unit: unitTitle(u) })}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  minHeight: 44, background: current ? C.primarySoft : C.bg,
                  border: `1px solid ${current ? C.primary : C.border}`, borderRadius: 10,
                  padding: '8px 8px 8px 12px', cursor: 'pointer', fontFamily: 'inherit', textAlign: 'left',
                }}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', minWidth: 0 }}>
                  <span style={{ fontSize: FONT.base, color: C.text }}>{unitTitle(u)}</span>
                  {current && (
                    <span style={pill(C.primary)}>
                      {startDate ? t('bookDetail.weekStarts', { date: startDate }) : t('bookDetail.thisWeek')}
                    </span>
                  )}
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                  <span style={{ fontSize: FONT.xs, color: C.textSoft }}>
                    {t('bookDetail.unitStarted', { started: countStarted(u.items, progressMap), total: u.items.length })}
                    {uc.due > 0 ? t('bookDetail.unitDueSuffix', { due: uc.due }) : ''}
                  </span>
                  <span style={{
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    width: 28, height: 28, borderRadius: 999, backgroundColor: C.primarySoft, flexShrink: 0,
                  }}>
                    <Play size={12} color={C.primary} fill={C.primary} style={{ marginLeft: 1 }} />
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        <div style={{ marginTop: SPACE.md, display: 'flex', gap: 16 }}>
          <button onClick={onAddWord} style={linkBtn}>
            <Plus size={14} /> {t('bookDetail.addWord')}
          </button>
          <button onClick={onBulkAddWords} style={linkBtn}>
            <ListPlus size={14} /> {t('bookDetail.pasteList')}
          </button>
        </div>
      </div>
    </div>
  );
}
