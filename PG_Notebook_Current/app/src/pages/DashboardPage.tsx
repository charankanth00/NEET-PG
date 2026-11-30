import { catalog } from '../lib/catalog';
import { navigate } from '../lib/routes';
type Props = { savedCount: number; recentCount: number };
export function DashboardPage({ savedCount, recentCount }: Props) {
  return <main className="main-content" id="main"><div className="eyebrow">WELCOME · PHASE 3 ANATOMY EXPANSION</div><h1>Your medical learning workspace</h1>
    <p className="lead">PG Notebook is being developed as a free NEET-PG learning platform. Start by exploring the proposed Anatomy syllabus. 26 chapter drafts across General Anatomy and Upper Limb, plus two pilot lessons are available; all await medical review.</p>
    <div className="notice"><strong>Transparency:</strong> these are curriculum planning titles, not published or medically verified lessons.</div>
    <div className="stat-row"><div className="stat"><strong>{catalog.sections.length}</strong><span>Sections</span></div><div className="stat"><strong>{catalog.chapters.length}</strong><span>Chapters</span></div><div className="stat"><strong>{catalog.units.length}</strong><span>Planned units</span></div><div className="stat"><strong>{savedCount}</strong><span>Saved</span></div></div>
    <div className="home-actions"><button className="primary-action" onClick={() => navigate('/anatomy')}>Browse Anatomy syllabus →</button><button className="secondary-action" onClick={() => navigate('/saved')}>View saved topics ({savedCount})</button><button className="secondary-action" onClick={() => navigate('/recent')}>Recently viewed ({recentCount})</button></div>
    <h2>Continue with Anatomy</h2><div className="home-actions"><button className="primary-action" onClick={() => navigate('/library')}>Open Anatomy Library</button></div><h2>Explore the pilot workspaces</h2><div className="home-actions"><button className="secondary-action" onClick={() => navigate('/study/ANAT-S02-C02-U04')}>Explore Brachial Plexus prototype →</button><button className="secondary-action" onClick={() => navigate('/study/ANAT-S10-C05-U01')}>Explore Kidney Histology prototype →</button></div><h2>What comes later?</h2><p className="lead">Try referenced draft lessons, a plexus schematic and kidney microscopy viewer. Gemini MCQs and flip flashcards are available from the sidebar. Complete medical coverage, reviewed assessments and qualified content approval remain outstanding.</p>
  </main>;
}
