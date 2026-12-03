import { useEffect, useRef, useState, type FormEvent } from 'react';
import { apiJson, automaticMix, isFlashcard, isQuestion, readWishlist, saveWishlist, type Flashcard, type Kind, type Mix, type Question } from '../features/practice/practice';
import { FlashcardView, QuestionView } from '../features/practice/PracticeCards';
import { unitsById } from '../lib/catalog';
import { navigate } from '../lib/routes';
import { foundationById } from '../features/content/contentLibrary';
import { getLessonPrototype } from '../features/learning/prototypeLessons';
import { NEET_PG_SUBJECTS, ANATOMY_GROUPS, HIGH_YIELD_SUBJECT_MODULES } from '../features/practice/medicalCurriculum';
import { BackButton } from '../components/BackButton';
import { GuestLockCard } from '../components/GuestLockNotice';
import { getActiveStudentKey, upsertQuizAttempt } from '../features/progress/progressStorage';
import { fetchUserState, saveUserStateRemote } from '../lib/storage';

type BankStats = { total: number; clinical: number; theoretical: number };

function isModuleInCurriculum(subj: string, mod: string): boolean {
  if (!mod.trim()) return true;
  if (subj === 'Anatomy') {
    return ANATOMY_GROUPS.some(group => group.units.some(u => u.title.toLowerCase() === mod.trim().toLowerCase()));
  }
  const list = HIGH_YIELD_SUBJECT_MODULES[subj];
  return list ? list.some(item => item.toLowerCase() === mod.trim().toLowerCase()) : false;
}

export function PracticePage({
  kind,
  unitId,
  initialSubject,
  onBack,
  isGuest = false,
  onOpenLogin,
}: {
  kind: Kind;
  unitId: string | null;
  initialSubject?: string | null;
  onBack?: () => void;
  isGuest?: boolean;
  onOpenLogin?: () => void;
}) {
  const mcqs = kind === 'mcqs';
  const unit = unitId ? unitsById.get(unitId) : undefined;
  const lesson = unitId ? getLessonPrototype(unitId) : undefined;
  const hasLesson = Boolean(lesson || (unitId && foundationById.has(unitId)));
  const startingSubject = initialSubject?.trim() || 'Anatomy';
  const isListedSubject = (NEET_PG_SUBJECTS as readonly string[]).includes(startingSubject);
  const initialModule = lesson?.label ?? unit?.title ?? '';
  const [subject, setSubject] = useState(startingSubject);
  const [module, setModule] = useState(initialModule);
  const [customSubject, setCustomSubject] = useState(!isListedSubject);
  const [customModule, setCustomModule] = useState(() => !isModuleInCurriculum(startingSubject, initialModule));
  const [difficulty, setDifficulty] = useState('moderate');
  const [count, setCount] = useState(10);
  const [mix, setMix] = useState<Mix>(() => automaticMix(10));
  const [questions, setQuestions] = useState<Question[]>([]);
  const [cards, setCards] = useState<Flashcard[]>([]);
  const activeUserKey = getActiveStudentKey();
  const [wishlist, setWishlist] = useState(() => (isGuest ? [] : readWishlist(activeUserKey)));
  const [view, setView] = useState<'generate' | 'wishlist'>('generate');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [saveMessage, setSaveMessage] = useState('');
  const [status, setStatus] = useState('Checking Gemini connection…');
  const [score, setScore] = useState({ correct: 0, answered: 0 });
  const [attemptMeta, setAttemptMeta] = useState<{ id: string; startedAt: string } | null>(null);
  const [bankStats, setBankStats] = useState<BankStats | null>(null);
  const [generateNew, setGenerateNew] = useState(false);
  const [practiceSource, setPracticeSource] = useState<'bank' | 'gemini' | 'hybrid' | null>(null);
  const [generationMeta, setGenerationMeta] = useState<{ generatedCount?: number; bankCount?: number } | null>(null);
  const controller = useRef<AbortController | null>(null);

  useEffect(() => {
    if (isGuest) return;
    const request = new AbortController();
    apiJson('/api/practice/status', { signal: request.signal })
      .then(result => setStatus(result.configured ? 'Gemini is configured. Ready to generate.' : 'Gemini needs a backend API key before new AI generation is available.'))
      .catch(e => { if (!request.signal.aborted) setStatus(e.message); });
    return () => { request.abort(); controller.current?.abort(); };
  }, [isGuest]);

  // Check saved topic question bank stats whenever topic changes
  useEffect(() => {
    if (isGuest) return;
    let active = true;
    apiJson(`/api/practice/bank?kind=${kind}&subject=${encodeURIComponent(subject)}&module=${encodeURIComponent(module)}`)
      .then((stats: BankStats) => {
        if (active) {
          setBankStats(stats);
          if (stats.total < count) setGenerateNew(true);
          else setGenerateNew(false);
        }
      })
      .catch(() => { if (active) setBankStats(null); });
    return () => { active = false; };
  }, [kind, subject, module, isGuest]);

  function handleCountChange(n: number) {
    const val = Math.max(1, Math.min(30, n));
    setCount(val);
    setMix(automaticMix(val));
    if (bankStats) {
      if (bankStats.total < val) {
        setGenerateNew(true);
      } else {
        setGenerateNew(false);
      }
    }
  }

  function handleSubjectSelect(newSubj: string) {
    if (newSubj === '__custom__') {
      setCustomSubject(true);
      setSubject('');
      setModule('');
      setCustomModule(true);
    } else {
      setCustomSubject(false);
      setSubject(newSubj);
      setModule('');
      setCustomModule(false);
    }
  }

  function handleModuleSelect(newMod: string) {
    if (newMod === '__custom__') {
      setCustomModule(true);
      setModule('');
    } else {
      setCustomModule(false);
      setModule(newMod);
    }
  }

  async function generate(event?: FormEvent, forceNew?: boolean) {
    if (event) event.preventDefault();
    setError('');
    if (!subject.trim()) { setError('Enter a subject.'); return; }
    if (!Number.isInteger(count) || count < 1 || count > 30) { setError('Choose 1–30 items.'); return; }
    if (mcqs && (Object.values(mix).some(n => !Number.isInteger(n) || n < 0) || Object.values(mix).reduce((a, b) => a + b, 0) !== count)) {
      setError('The question type counts must add up to the total.');
      return;
    }

    const needsAi = bankStats ? bankStats.total < count : true;
    const isNew = forceNew !== undefined ? forceNew : (needsAi ? true : generateNew);
    setBusy(true);
    const request = new AbortController();
    controller.current = request;
    const timeout = window.setTimeout(() => request.abort(), 100000);
    try {
      const result = await apiJson('/api/practice/generate', {
        method: 'POST',
        signal: request.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind,
          subject,
          module,
          difficulty,
          count,
          ...(mcqs ? { mix } : {}),
          generateNew: isNew
        })
      });
      if (!Array.isArray(result.items) || result.items.length === 0 || !result.items.every(mcqs ? isQuestion : isFlashcard)) {
        throw new Error('The generated set was invalid. Please try again.');
      }
      setPracticeSource(result.source ?? (isNew ? 'gemini' : 'bank'));
      setGenerationMeta({ generatedCount: result.generatedCount, bankCount: result.bankCount });
      if (result.bankStats) {
        setBankStats(result.bankStats);
        if (result.bankStats.total >= count) {
          setGenerateNew(false);
        }
      }
      if (mcqs) {
        setQuestions(result.items);
        setScore({ correct: 0, answered: 0 });
        setAttemptMeta({
          id: `quiz-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          startedAt: new Date().toISOString(),
        });
      }
      else setCards(result.items);
    } catch (e) {
      setError(e instanceof Error && e.name === 'AbortError' ? 'Generation stopped or timed out. Try fewer items.' : e instanceof Error ? e.message : 'Generation failed.');
    } finally {
      clearTimeout(timeout);
      setBusy(false);
    }
  }

  useEffect(() => {
    if (isGuest) {
      setWishlist([]);
      return;
    }
    let active = true;
    const localList = readWishlist(activeUserKey);
    setWishlist(localList);
    fetchUserState().then(remote => {
      if (!active || !remote) return;
      const seen = new Set<string>();
      const merged = [...localList, ...(remote.wishlist || [])].filter(
        c => isFlashcard(c) && !seen.has(c.id) && Boolean(seen.add(c.id))
      );
      if (merged.length > 0) {
        saveWishlist(merged, activeUserKey);
        setWishlist(merged);
        if (merged.length > (remote.wishlist?.length ?? 0)) {
          void saveUserStateRemote({ wishlist: merged });
        }
      }
    });
    return () => { active = false; };
  }, [isGuest, activeUserKey]);

  function toggleWishlist(card: Flashcard) {
    if (isGuest) return;
    const previous = readWishlist(activeUserKey);
    const removing = previous.some(saved => saved.id === card.id);
    const next = removing ? previous.filter(saved => saved.id !== card.id) : [card, ...previous];
    if (saveWishlist(next, activeUserKey)) {
      setWishlist(next);
      setSaveMessage(removing ? 'Removed from wishlist.' : 'Saved to your personal wishlist.');
      void saveUserStateRemote({ wishlist: next });
    }
    else setSaveMessage('Could not save: browser storage is unavailable or full. Your wishlist was not changed.');
  }

  const total = Object.values(mix).reduce((a, b) => a + b, 0);

  if (isGuest) {
    return (
      <main className="main-content practice-page" id="main">
        {onBack && <BackButton onBack={onBack} />}
        <div className="eyebrow">SIGN IN REQUIRED</div>
        <h1>{mcqs ? 'MCQs' : 'Flashcards'}</h1>
        <GuestLockCard
          title={mcqs ? 'MCQ Practice Requires Sign In' : 'Flashcards Require Sign In'}
          description={
            mcqs
              ? 'Topic MCQ question banks, clinical vignettes, and score tracking are restricted in Guest Mode. Sign in or create a free Student account to practice MCQs.'
              : 'Interactive active-recall flip flashcards and wishlists are restricted in Guest Mode. Sign in or create a free Student account to unlock flashcards.'
          }
          onSignIn={() => (onOpenLogin ? onOpenLogin() : navigate('/login'))}
          onBack={onBack}
        />
      </main>
    );
  }

  return <main className="main-content practice-page" id="main">
    {unit ? <button className="text-button" onClick={() => navigate(`/${hasLesson ? 'study' : 'anatomy'}/${encodeURIComponent(unit.id)}`)}>{hasLesson ? 'Back to lesson' : 'Back to topic'}</button> : (onBack && <BackButton onBack={onBack} />)}
    <div className="eyebrow">PERSONAL PRACTICE · TOPIC QUESTION BANK & AI</div>
    <h1>{mcqs ? 'MCQs' : 'Flashcards'}</h1>
    <p className="lead">{mcqs ? 'Build a focused question set for your next study session.' : 'Turn a topic into active recall, then keep useful cards in your wishlist.'}</p>
    <div className="notice">AI-generated practice may contain errors and has not been medically reviewed. Check explanations against trusted textbooks. Questions are saved to the topic bank and served jumbled to minimize repetitive generation costs.</div>
    {!mcqs && <nav className="practice-actions" aria-label="Flashcard views"><button aria-pressed={view === 'generate'} onClick={() => setView('generate')}>Practice flashcards</button><button aria-pressed={view === 'wishlist'} onClick={() => { setWishlist(readWishlist(activeUserKey)); setView('wishlist'); }}>My wishlist ({wishlist.length})</button></nav>}
    {view === 'generate' && <>
      <p className="practice-meta" role="status">{status}</p>

      {bankStats && bankStats.total > 0 ? (
        <div className="notice" style={{ background: 'var(--surface-soft)', borderLeft: '3px solid var(--accent)', margin: '14px 0', padding: '12px 16px' }}>
          <strong>📚 Topic Question Bank:</strong> {bankStats.total} {mcqs ? 'questions' : 'cards'} saved for {module ? `"${module}"` : subject}
          {mcqs && bankStats.clinical > 0 && bankStats.theoretical > 0 ? ` (${bankStats.clinical} clinical, ${bankStats.theoretical} theoretical)` : ''}.
          <div style={{ marginTop: '4px', fontSize: '13px', color: 'var(--muted)' }}>
            Practice questions are served jumbled from the bank at zero API cost. Check the option below if you want to generate brand new questions with AI to expand this bank.
          </div>
        </div>
      ) : (
        <div className="notice" style={{ background: 'var(--surface-soft)', borderLeft: '3px solid var(--muted)', margin: '14px 0', padding: '12px 16px' }}>
          <strong>📚 Topic Question Bank:</strong> No saved questions yet for this topic. First set will be generated with Gemini AI and automatically saved to your topic bank.
        </div>
      )}

      <form className="practice-form" onSubmit={e => generate(e)}>
        <fieldset disabled={busy}><legend>Customize your {mcqs ? 'questions' : 'flashcards'}</legend>
          <div className="practice-fields">
            <label>
              Subject
              {!customSubject ? (
                <select
                  value={subject}
                  onChange={e => handleSubjectSelect(e.target.value)}
                >
                  {NEET_PG_SUBJECTS.map(subj => (
                    <option key={subj} value={subj}>
                      {subj}
                    </option>
                  ))}
                  <option value="__custom__">✏️ Other / Custom Subject…</option>
                </select>
              ) : (
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    required
                    maxLength={100}
                    value={subject}
                    onChange={e => setSubject(e.target.value)}
                    placeholder="Type subject name…"
                    style={{ flex: 1 }}
                    autoFocus
                  />
                  <button
                    type="button"
                    className="learning-control"
                    style={{ fontSize: '12px', padding: '6px 10px', whiteSpace: 'nowrap' }}
                    onClick={() => handleSubjectSelect('Anatomy')}
                  >
                    Select from list
                  </button>
                </div>
              )}
            </label>

            <label>
              Module or subtopic (optional)
              {!customModule ? (
                <select
                  value={module}
                  onChange={e => handleModuleSelect(e.target.value)}
                >
                  <option value="">-- All / General {subject} --</option>
                  {subject === 'Anatomy' ? (
                    ANATOMY_GROUPS.map(group => (
                      <optgroup key={group.sectionId} label={group.sectionTitle}>
                        {group.units.map(u => (
                          <option key={u.id} value={u.title}>
                            {u.title}
                          </option>
                        ))}
                      </optgroup>
                    ))
                  ) : HIGH_YIELD_SUBJECT_MODULES[subject] ? (
                    <optgroup label={`${subject} High-Yield Modules`}>
                      {HIGH_YIELD_SUBJECT_MODULES[subject].map(item => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </optgroup>
                  ) : null}
                  <option value="__custom__">✏️ Type custom subtopic…</option>
                </select>
              ) : (
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    maxLength={150}
                    value={module}
                    onChange={e => setModule(e.target.value)}
                    placeholder={`e.g. ${subject === 'Anatomy' ? 'Axilla or Brachial plexus' : 'Specific condition, drug, or organ'}…`}
                    style={{ flex: 1 }}
                    autoFocus
                  />
                  <button
                    type="button"
                    className="learning-control"
                    style={{ fontSize: '12px', padding: '6px 10px', whiteSpace: 'nowrap' }}
                    onClick={() => {
                      setCustomModule(false);
                      setModule('');
                    }}
                  >
                    Select from list
                  </button>
                </div>
              )}
            </label>
            <label>Difficulty<select value={difficulty} onChange={e => setDifficulty(e.target.value)}><option value="easy">Easy</option><option value="moderate">Moderate</option><option value="hard">Hard</option></select></label>
            <label>
              Number of {mcqs ? 'questions' : 'flashcards'}
              <input
                type="number"
                min={1}
                max={30}
                required
                value={count}
                onChange={e => handleCountChange(Number(e.target.value))}
              />
              <div style={{ display: 'flex', gap: '6px', marginTop: '6px', flexWrap: 'wrap' }}>
                {[5, 10, 15, 20, 25, 30].map(preset => (
                  <button
                    key={preset}
                    type="button"
                    className={`learning-control ${count === preset ? 'selected' : ''}`}
                    style={{
                      padding: '4px 10px',
                      fontSize: '12px',
                      fontWeight: count === preset ? 700 : 500,
                      background: count === preset ? 'var(--accent)' : 'var(--surface-soft)',
                      color: count === preset ? 'white' : 'var(--ink)',
                      borderColor: count === preset ? 'var(--accent)' : 'var(--border)',
                      borderRadius: '6px',
                      cursor: 'pointer'
                    }}
                    onClick={() => handleCountChange(preset)}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </label>
          </div>
          {mcqs && <div className="question-mix"><h2>Question mix</h2><p>Questions are divided evenly between clinical and theoretical, with any extra question assigned to clinical. You can adjust each count.</p>
            <div className="practice-fields">{(['clinical', 'theoretical'] as const).map(type => <label key={type}>{type === 'clinical' ? 'Clinical' : 'Theoretical'}<input type="number" min={0} max={count} required value={mix[type]} onChange={e => setMix({ ...mix, [type]: Number(e.target.value) })} /></label>)}</div>
            <p role="status">Allocated: {total} / {count}{total !== count && ' — adjust the counts to match.'}</p>
            <button type="button" onClick={() => setMix(automaticMix(count))}>Auto-divide questions</button>
            <p>Image-based questions will be available when built-in medical images are ready.</p>
          </div>}

          {bankStats && bankStats.total > 0 && (
            <div style={{ margin: '16px 0 10px', padding: '12px 14px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '8px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}>
                <input
                  type="checkbox"
                  checked={generateNew}
                  onChange={e => setGenerateNew(e.target.checked)}
                />
                <span>✨ Generate brand new questions with Gemini AI (appends to topic bank)</span>
              </label>
              <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '6px', paddingLeft: '24px', lineHeight: 1.5 }}>
                {bankStats.total < count ? (
                  <span style={{ color: '#0284c7', fontWeight: 600 }}>
                    ⚡ <strong>Auto-fill active:</strong> Your bank currently has {bankStats.total} {mcqs ? 'questions' : 'cards'}. Gemini will generate the missing {count - bankStats.total} {mcqs ? 'questions' : 'cards'} to complete your set of {count} and append them to your bank.
                  </span>
                ) : generateNew ? (
                  <span>
                    Gemini will generate {count} fresh questions and add them to your bank (expanding from {bankStats.total} to {bankStats.total + count}).
                  </span>
                ) : (
                  <span>
                    All {count} questions will be drawn jumbled from the {bankStats.total} saved items (zero API cost, instant load).
                  </span>
                )}
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginTop: '16px', flexWrap: 'wrap' }}>
            <button className="primary-action" type="submit" disabled={mcqs && total !== count}>
              {busy
                ? 'Preparing questions…'
                : !bankStats || bankStats.total === 0
                ? (mcqs ? `✨ Generate ${count} MCQs with AI` : `✨ Generate ${count} Cards with AI`)
                : bankStats.total < count
                ? (mcqs
                    ? `Practice ${count} MCQs (${bankStats.total} from bank + ${count - bankStats.total} new with AI)`
                    : `Practice ${count} Cards (${bankStats.total} from bank + ${count - bankStats.total} new with AI)`)
                : generateNew
                ? (mcqs ? `✨ Generate ${count} New MCQs with AI` : `✨ Generate ${count} New Cards with AI`)
                : (mcqs ? `Practice ${count} Jumbled MCQs` : `Practice ${count} Jumbled Cards`)}
            </button>
          </div>
        </fieldset>
      </form>
      {busy && <p role="status">Preparing your practice set. AI generation can take up to 90 seconds, while bank questions load instantly.</p>}
      {error && <p className="notice" role="alert">{error}</p>}
    </>}
    {!mcqs && <p role="status" className="practice-meta">{saveMessage || 'Wishlist cards are saved on this browser, without account sync. Clearing browser data removes them.'}</p>}
    {mcqs && questions.length > 0 && <section aria-label="Generated questions">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '12px' }}>
        <div>
          <h2>Your practice set</h2>
          <p className="practice-meta" style={{ margin: 0 }}>
            {questions[0].subject}{questions[0].module && ` / ${questions[0].module}`} · {questions.length} questions
            {practiceSource === 'bank'
              ? ` · 📦 Served jumbled from topic bank (${bankStats?.total ?? questions.length} total saved)`
              : practiceSource === 'hybrid'
              ? ` · ⚡ Combined: ${generationMeta?.bankCount ?? (questions.length - (generationMeta?.generatedCount ?? 0))} from topic bank + ${generationMeta?.generatedCount ?? 0} generated fresh with AI (bank now has ${bankStats?.total ?? questions.length} questions)`
              : ` · ✨ Generated fresh with AI (appended to topic bank, now ${bankStats?.total ?? questions.length} total)`}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button className="secondary-action" type="button" onClick={() => generate(undefined, false)} title="Re-shuffle and practice again from topic bank">
            🔀 Jumble & Practice Again
          </button>
          <button className="secondary-action" type="button" onClick={() => generate(undefined, true)} title="Generate fresh questions with AI and append to topic bank">
            ✨ Generate More with AI
          </button>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap', marginBottom: '10px' }}>
        <p role="status" style={{ margin: 0 }}>
          {score.correct} correct / {score.answered} answered · {questions.length - score.answered} remaining
          {score.answered > 0 && ` (${Math.round((score.correct / score.answered) * 100)}%)`}
        </p>
        {score.answered > 0 && (
          <span style={{ fontSize: '12px', color: '#047857', fontWeight: 600 }}>
            ✓ Saved to Progress ·{' '}
            <button type="button" className="text-button" onClick={() => navigate('/progress')} style={{ padding: 0, textDecoration: 'underline' }}>
              View Progress →
            </button>
          </span>
        )}
      </div>
      {questions.map((q, index) => (
        <QuestionView
          key={q.id}
          question={q}
          index={index}
          onAnswer={correct => {
            setScore(prev => {
              const nextCorrect = prev.correct + Number(correct);
              const nextAnswered = prev.answered + 1;
              if (attemptMeta) {
                upsertQuizAttempt({
                  id: attemptMeta.id,
                  subject: questions[0]?.subject || subject,
                  subtopic: questions[0]?.module || module || 'General',
                  unitId: unit?.id || '',
                  difficulty,
                  totalQuestions: questions.length,
                  answeredQuestions: nextAnswered,
                  correctAnswers: nextCorrect,
                  source: practiceSource ?? 'bank',
                  startedAt: attemptMeta.startedAt,
                });
              }
              return { correct: nextCorrect, answered: nextAnswered };
            });
          }}
        />
      ))}
    </section>}
    {!mcqs && <section aria-label={view === 'wishlist' ? 'Saved flashcards' : 'Generated flashcards'}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '12px', marginBottom: '12px' }}>
        <div>
          <h2>{view === 'wishlist' ? 'My wishlist' : 'Your flashcards'}</h2>
          {view === 'generate' && cards.length > 0 && (
            <p className="practice-meta" style={{ margin: 0 }}>
              {cards[0].subject}{cards[0].module && ` / ${cards[0].module}`} · {cards.length} cards
              {practiceSource === 'bank'
                ? ` · 📦 Served jumbled from topic bank (${bankStats?.total ?? cards.length} total saved)`
                : ` · ✨ Generated fresh with AI (appended to topic bank, now ${bankStats?.total ?? cards.length} total)`}
            </p>
          )}
        </div>
        {view === 'generate' && cards.length > 0 && (
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button className="secondary-action" type="button" onClick={() => generate(undefined, false)} title="Re-shuffle and practice again from topic bank">
              🔀 Jumble & Practice Again
            </button>
            <button className="secondary-action" type="button" onClick={() => generate(undefined, true)} title="Generate fresh cards with AI and append to topic bank">
              ✨ Generate More with AI
            </button>
          </div>
        )}
      </div>
      {(view === 'wishlist' ? wishlist : cards).length === 0 ? <div className="empty-state">{view === 'wishlist' ? 'No saved cards yet. Generate a set and tap the heart on a card.' : 'Choose your topic above to generate your first set.'}</div> : <div className="flashcard-grid">{(view === 'wishlist' ? wishlist : cards).map(card => <FlashcardView key={card.id} card={card} saved={wishlist.some(saved => saved.id === card.id)} toggle={() => toggleWishlist(card)} />)}</div>}
    </section>}
  </main>;
}
