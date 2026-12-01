import { catalog } from '../lib/catalog';
import { navigate } from '../lib/routes';
type Props = { savedCount: number; recentCount: number; isGuest?: boolean; onOpenLogin?: () => void };
export function DashboardPage({ savedCount, recentCount, isGuest = false, onOpenLogin }: Props) {
  return <main className="main-content" id="main"><div className="eyebrow">WELCOME · PHASE 3 ANATOMY EXPANSION</div><h1>Your medical learning workspace</h1>
    <p className="lead">PG Notebook is being developed as a free NEET-PG learning platform. Start by exploring the proposed Anatomy syllabus. 26 chapter drafts across General Anatomy and Upper Limb, plus two pilot lessons are available.</p>
    {isGuest && (
      <div className="notice" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div><strong>Guest Preview Mode:</strong> You can browse the syllabus and read Detailed Study previews. Sign in to save lessons and unlock MCQs, Flashcards, Visual Spotters, and Bedside Scenarios.</div>
        {onOpenLogin && <button type="button" className="primary-action learning-control" style={{ background: 'var(--accent)', color: 'var(--surface)', borderColor: 'var(--accent)', fontWeight: 700 }} onClick={onOpenLogin}>Sign In / Create Account</button>}
      </div>
    )}
    <div className="stat-row"><div className="stat"><strong>{catalog.sections.length}</strong><span>Sections</span></div><div className="stat"><strong>{catalog.chapters.length}</strong><span>Chapters</span></div><div className="stat"><strong>{catalog.units.length}</strong><span>Planned units</span></div><div className="stat"><strong>{isGuest ? '🔒' : savedCount}</strong><span>{isGuest ? 'Saved (Sign in)' : 'Saved'}</span></div></div>
    <div className="home-actions"><button className="primary-action" onClick={() => navigate('/anatomy')}>Browse Anatomy syllabus →</button><button className="secondary-action" onClick={() => navigate('/saved')}>{isGuest ? '🔒 Saved topics (Sign in)' : `View saved topics (${savedCount})`}</button><button className="secondary-action" onClick={() => navigate('/recent')}>Recently viewed ({recentCount})</button></div>
    <h2>Continue with Anatomy</h2><div className="home-actions"><button className="primary-action" onClick={() => navigate('/library')}>Open Anatomy Library</button></div><h2>Explore the pilot workspaces</h2><div className="home-actions"><button className="secondary-action" onClick={() => navigate('/study/ANAT-S02-C02-U04')}>Explore Brachial Plexus prototype →</button><button className="secondary-action" onClick={() => navigate('/study/ANAT-S10-C05-U01')}>Explore Kidney Histology prototype →</button></div>
  </main>;
}
