import { useState } from 'react';
import { plexusEdges, plexusNodes, upstreamPath } from './plexusGraph';
export function PlexusLab({ sessionId }: { sessionId: string }) {
  const initial = sessionId === 'foundations' ? 'upper' : sessionId === 'relationships' ? 'posterior' : 'median';
  const [selected, setSelected] = useState(initial);
  const [spatial, setSpatial] = useState(false);
  const [rotation, setRotation] = useState(20);
  const [labels, setLabels] = useState(true);
  const highlighted = upstreamPath(selected);
  const angle = (spatial ? rotation : 0) * Math.PI / 180;
  function point(id: string) {
    const node = plexusNodes.find(n => n.id === id)!;
    return { x: 400 + (node.x - 400) * Math.cos(angle) + node.z * Math.sin(angle), y: node.y };
  }
  return <div className="medical-visual">
    <p className="draft-status">Original connectivity schematic. The 3D depth is illustrative, not anatomical position or a surgical model. Collateral branches are omitted.</p>
    <label className="visual-field">Trace upstream from<select value={selected} onChange={e => setSelected(e.target.value)}>{plexusNodes.map(n => <option key={n.id} value={n.id}>{n.group}: {n.label}</option>)}</select></label>
    <div className="practice-actions"><button className="learning-control" aria-pressed={spatial} onClick={() => setSpatial(!spatial)}>{spatial ? 'Use flat 2D view' : 'Use illustrative 3D view'}</button><button className="learning-control" aria-pressed={labels} onClick={() => setLabels(!labels)}>{labels ? 'Hide diagram labels' : 'Show diagram labels'}</button></div>
    {spatial && <label className="visual-field">Rotate schematic: {rotation}°<input aria-label="Rotate schematic" type="range" min={-45} max={45} value={rotation} onChange={e => setRotation(Number(e.target.value))} /></label>}
    <div className="plexus-canvas"><svg viewBox="0 0 820 460" role="img" aria-label={`Brachial plexus schematic, tracing upstream from ${selected}; equivalent connections listed below`}>
      {plexusEdges.map(([from,to]) => { const a = point(from), b = point(to); const active = highlighted.has(from) && highlighted.has(to); return <line key={`${from}-${to}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={active ? '#087f83' : '#94a3b8'} strokeWidth={active ? 5 : 2} opacity={active ? 1 : .45} />; })}
      {plexusNodes.map(n => { const p = point(n.id); return <g key={n.id}><circle cx={p.x} cy={p.y} r={n.id === selected ? 10 : 6} fill={highlighted.has(n.id) ? '#087f83' : '#64748b'} stroke={n.id === selected ? '#e99c20' : 'none'} strokeWidth={4} />{labels && <text x={p.x + 10} y={p.y - 12} fontSize="12" fill="currentColor">{n.label}</text>}</g>; })}
    </svg></div>
    <p role="status">Selected: {plexusNodes.find(n => n.id === selected)?.label}. Highlighted lines trace its upstream connections.</p>
    <details className="recall-answer"><summary>Accessible connection list</summary><ul>{plexusEdges.filter(([from,to]) => highlighted.has(from) && highlighted.has(to)).map(([from,to]) => <li key={`${from}-${to}`}>{plexusNodes.find(n => n.id === from)?.label} to {plexusNodes.find(n => n.id === to)?.label}</li>)}</ul></details>
    <p className="draft-status">Connectivity reference: <a href="https://www.ncbi.nlm.nih.gov/books/NBK500016/" target="_blank" rel="noreferrer">Brachial plexus anatomy</a>. Medical review pending.</p>
  </div>;
}
