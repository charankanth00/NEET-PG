import { BackButton } from '../components/BackButton';
import { HIGH_YIELD_SUBJECT_MODULES } from '../features/practice/medicalCurriculum';
import { catalog } from '../lib/catalog';
import { navigate } from '../lib/routes';
import { STUDY_YEARS, getSubjectModuleCount, getYearStats, studyYearsById } from '../lib/studyYears';

type HomeProps = {
  savedCount: number;
  recentCount: number;
  isGuest?: boolean;
  onOpenLogin?: () => void;
};

export function DashboardPage({ isGuest = false, onOpenLogin }: HomeProps) {
  return (
    <main className="main-content" id="main">
      <div className="eyebrow">NEET-PG · MBBS STUDY YEARS</div>
      <h1>Which year do you want to study?</h1>
      <p className="lead">
        Choose your MBBS year to open your subject learning workspace, syllabus topics, and NEET-PG practice modules.
      </p>

      {isGuest && (
        <div
          className="notice"
          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}
        >
          <div>
            <strong>Guest Preview Mode:</strong> Browse years and preview Detailed Study notes. Sign in to save lessons and unlock MCQs, Flashcards, Visual Spotters, Bedside Scenarios, and Progress tracking.
          </div>
          {onOpenLogin && (
            <button
              type="button"
              className="primary-action learning-control"
              style={{ background: 'var(--accent)', color: 'var(--surface)', borderColor: 'var(--accent)', fontWeight: 700 }}
              onClick={onOpenLogin}
            >
              Sign In / Create Account
            </button>
          )}
        </div>
      )}

      <section className="year-grid" aria-label="Select MBBS year of study">
        {STUDY_YEARS.map((year, idx) => {
          const stats = getYearStats(year);
          return (
            <button
              key={year.id}
              type="button"
              className="year-card"
              onClick={() => navigate(`/year/${year.id}`)}
            >
              <div className="year-card-top">
                <span className="year-badge">0{idx + 1}</span>
                <span className="year-phase">{year.phaseLabel}</span>
              </div>
              <h2>{year.ordinalLabel}</h2>
              <p className="year-subtitle">{year.subtitle}</p>
              <p className="year-desc">{year.description}</p>
              <div className="year-subject-pills">
                {year.subjects.slice(0, 4).map((subj) => (
                  <span key={subj} className="year-subject-pill">
                    {subj}
                  </span>
                ))}
                {year.subjects.length > 4 && (
                  <span className="year-subject-pill muted-pill">+{year.subjects.length - 4} more</span>
                )}
              </div>
              <div className="year-card-footer">
                <span>
                  {stats.subjectCount} {stats.subjectCount === 1 ? 'subject' : 'subjects'} · {stats.moduleCount} topics
                </span>
                <span className="year-open-link">Open {year.ordinalLabel} →</span>
              </div>
            </button>
          );
        })}
      </section>
    </main>
  );
}

type YearWorkspaceProps = {
  yearId: string | null | undefined;
  savedCount: number;
  recentCount: number;
  isGuest?: boolean;
  onOpenLogin?: () => void;
  onRequireAuth?: (feature: string) => void;
  onBack?: () => void;
};

export function YearWorkspacePage({
  yearId,
  savedCount,
  recentCount,
  isGuest = false,
  onOpenLogin,
  onRequireAuth,
  onBack,
}: YearWorkspaceProps) {
  const year = studyYearsById.get(yearId || '1') ?? STUDY_YEARS[0];
  const isFirstYear = year.id === '1';
  const yearStats = getYearStats(year);

  function openSubjectPractice(kind: 'mcqs' | 'flashcards', subject: string) {
    if (isGuest) {
      if (onRequireAuth) {
        onRequireAuth(kind === 'mcqs' ? 'practice MCQs' : 'practice flashcards');
      } else if (onOpenLogin) {
        onOpenLogin();
      } else {
        navigate('/login');
      }
      return;
    }
    navigate(`/${kind}/subject/${encodeURIComponent(subject)}`);
  }

  return (
    <main className="main-content" id="main">
      {onBack && <BackButton onBack={() => navigate('/')} label="← All Years" />}
      <div className="eyebrow">
        {year.ordinalLabel.toUpperCase()} · {year.phaseLabel}
      </div>
      <h1>Your medical learning workspace</h1>
      <p className="lead">
        {year.ordinalLabel} MBBS workspace — {year.description}
      </p>

      {isGuest && (
        <div
          className="notice"
          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}
        >
          <div>
            <strong>Guest Preview Mode:</strong> You can browse the syllabus and read Detailed Study previews. Sign in to save lessons and unlock MCQs, Flashcards, Visual Spotters, and Bedside Scenarios.
          </div>
          {onOpenLogin && (
            <button
              type="button"
              className="primary-action learning-control"
              style={{ background: 'var(--accent)', color: 'var(--surface)', borderColor: 'var(--accent)', fontWeight: 700 }}
              onClick={onOpenLogin}
            >
              Sign In / Create Account
            </button>
          )}
        </div>
      )}

      {isFirstYear ? (
        <div className="stat-row">
          <div className="stat">
            <strong>{catalog.sections.length}</strong>
            <span>Sections</span>
          </div>
          <div className="stat">
            <strong>{catalog.chapters.length}</strong>
            <span>Chapters</span>
          </div>
          <div className="stat">
            <strong>{catalog.units.length}</strong>
            <span>Planned units</span>
          </div>
          <div className="stat">
            <strong>{isGuest ? '🔒' : savedCount}</strong>
            <span>{isGuest ? 'Saved (Sign in)' : 'Saved'}</span>
          </div>
        </div>
      ) : (
        <div className="stat-row">
          <div className="stat">
            <strong>{yearStats.subjectCount}</strong>
            <span>Subjects</span>
          </div>
          <div className="stat">
            <strong>{yearStats.moduleCount}</strong>
            <span>High-yield topics</span>
          </div>
          <div className="stat">
            <strong>MCQs &amp; Cards</strong>
            <span>Active recall</span>
          </div>
          <div className="stat">
            <strong>{isGuest ? '🔒' : savedCount}</strong>
            <span>{isGuest ? 'Saved (Sign in)' : 'Saved'}</span>
          </div>
        </div>
      )}

      <div className="home-actions">
        {isFirstYear ? (
          <button type="button" className="primary-action" onClick={() => navigate('/anatomy')}>
            Browse Anatomy syllabus →
          </button>
        ) : (
          <button
            type="button"
            className="primary-action"
            onClick={() => openSubjectPractice('mcqs', year.subjects[0])}
          >
            {isGuest ? `🔒 Practice ${year.subjects[0]} MCQs` : `Practice ${year.subjects[0]} MCQs →`}
          </button>
        )}
        <button type="button" className="secondary-action" onClick={() => navigate('/saved')}>
          {isGuest ? '🔒 Saved topics (Sign in)' : `View saved topics (${savedCount})`}
        </button>
        <button type="button" className="secondary-action" onClick={() => navigate('/recent')}>
          Recently viewed ({recentCount})
        </button>
      </div>

      <h2 style={{ marginTop: '28px', marginBottom: '14px' }}>{year.ordinalLabel} Subjects</h2>
      <div className="year-subject-grid">
        {year.subjects.map((subject) => {
          const moduleCount = getSubjectModuleCount(subject);
          const sampleModules =
            subject === 'Anatomy'
              ? catalog.sections.slice(0, 4).map((s) => s.title)
              : (HIGH_YIELD_SUBJECT_MODULES[subject] ?? []).slice(0, 3);
          return (
            <article key={subject} className="year-subject-card">
              <div className="year-subject-header">
                <h3>{subject}</h3>
                <span className="results-count">{moduleCount} topics</span>
              </div>
              {sampleModules.length > 0 && (
                <ul className="year-subject-topics">
                  {sampleModules.map((topic) => (
                    <li key={topic}>{topic}</li>
                  ))}
                </ul>
              )}
              <div className="year-subject-actions">
                {subject === 'Anatomy' && (
                  <button
                    type="button"
                    className="primary-action learning-control"
                    onClick={() => navigate('/anatomy')}
                  >
                    Open Syllabus →
                  </button>
                )}
                <button
                  type="button"
                  className={subject === 'Anatomy' ? 'secondary-action learning-control' : 'primary-action learning-control'}
                  onClick={() => openSubjectPractice('mcqs', subject)}
                >
                  {isGuest ? '🔒 MCQs' : 'Practice MCQs'}
                </button>
                <button
                  type="button"
                  className="secondary-action learning-control"
                  onClick={() => openSubjectPractice('flashcards', subject)}
                >
                  {isGuest ? '🔒 Flashcards' : 'Flashcards'}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}
