import { useEffect, useMemo, useState } from 'react';
import { chaptersById, sectionsById, unitsById } from '../lib/catalog';
import type { PublicCatalog, CatalogSource } from '../services/catalogApi';
import { UnitDetail } from '../components/UnitDetail';
import { UnitList } from '../components/UnitList';
import { navigate } from '../lib/routes';
import { CatalogConnection } from '../components/CatalogConnection';
type Props = { catalog: PublicCatalog; source: CatalogSource; loading: boolean; error: string | null; retry: () => void; unitId: string | null; bookmarks: string[]; toggle: (id: string) => void; open: (id: string) => void };
const PAGE_SIZE = 24;
export function AnatomyPage({ catalog, source, loading, error, retry, unitId, bookmarks, toggle, open }: Props) {
  const selected = unitId ? unitsById.get(unitId) : undefined;
  const initialSection = selected ? chaptersById.get(selected.chapterId)?.sectionId : undefined;
  const [sectionId, setSectionId] = useState(initialSection ?? catalog.sections[0]?.id ?? '');
  const [chapterId, setChapterId] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  // Opening a topic link after the page mounted must update the syllabus filters too.
  useEffect(() => {
    if (!selected) return;
    const parent = chaptersById.get(selected.chapterId);
    if (!parent) return;
    setSectionId(parent.sectionId);
    setChapterId(parent.id);
    setSearch('');
    setPage(1);
  }, [unitId]);
  const chapters = catalog.chapters.filter(ch => ch.sectionId === sectionId);
  const filtered = useMemo(() => catalog.units.filter(unit => {
    const chapter = chaptersById.get(unit.chapterId);
    const sec = chapter ? sectionsById.get(chapter.sectionId) : undefined;
    const needle = search.trim().toLowerCase();
    if (needle) return [unit.title, unit.id, chapter?.title, sec?.title].some(value => value?.toLowerCase().includes(needle));
    return chapter?.sectionId === sectionId && (chapterId === 'all' || chapterId === unit.chapterId);
  }), [sectionId, chapterId, search]);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pages);
  return <><main className="main-content" id="main"><div className="eyebrow">ANATOMY · PLANNING INVENTORY</div><h1>Explore Anatomy</h1>
    <p className="lead">Explore sections, chapters and planned units. A title does not yet mean a finished lesson exists.</p>
    <CatalogConnection source={source} loading={loading} error={error} retry={retry} />
    <div className="filters"><div className="field"><label htmlFor="search">Search all units</label><input id="search" type="search" placeholder="e.g. brachial plexus" value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} /></div>
      <div className="field"><label htmlFor="section">Section</label><select id="section" value={sectionId} onChange={e => { setSectionId(e.target.value); setChapterId('all'); setPage(1); }} >{catalog.sections.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}</select></div></div>
    {!search && <div className="field" style={{ maxWidth: 420, marginBottom: 20 }}><label htmlFor="chapter">Chapter</label><select id="chapter" value={chapterId} onChange={e => {setChapterId(e.target.value);setPage(1);}}><option value="all">All chapters</option>{chapters.map(ch => <option key={ch.id} value={ch.id}>{ch.title}</option>)}</select></div>}
    <div className="section-title"><h2>Learning units</h2><span className="results-count">{filtered.length} results</span></div>
    <UnitList units={filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)} bookmarks={bookmarks} toggle={toggle} open={open} empty="No matching units found." />
    {pages > 1 && <nav className="pagination" aria-label="Results pages"><button disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>← Previous</button><span>Page {currentPage} of {pages}</span><button disabled={currentPage === pages} onClick={() => setPage(currentPage + 1)}>Next →</button></nav>}
    {selected && <button className="text-button" onClick={() => navigate('/anatomy')}>Clear selected topic</button>}
    </main>{unitId && <UnitDetail unitId={unitId} bookmarks={bookmarks} toggle={toggle} />}</>;
}
