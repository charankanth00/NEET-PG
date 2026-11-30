import { useState } from 'react';
const planes = {
  sagittal: { points: '170,35 245,70 245,235 170,200', label: 'Sagittal plane', description: 'Divides right from left. A median sagittal plane passes through the midline.' },
  coronal: { points: '100,55 250,55 250,220 100,220', label: 'Coronal plane', description: 'Divides anterior from posterior.' },
  transverse: { points: '70,140 200,95 300,140 170,185', label: 'Transverse plane', description: 'Divides superior from inferior.' },
};
export function OrientationFigure() {
 const [selected, setSelected] = useState<keyof typeof planes>('sagittal');
 return <figure className="orientation-figure">
  <h3>Explore the three planes</h3>
  <div className="practice-actions">{Object.entries(planes).map(([key,value])=><button key={key} className="learning-control" aria-pressed={selected===key} onClick={()=>setSelected(key as keyof typeof planes)}>{value.label}</button>)}</div>
  <svg viewBox="0 0 370 280" role="img" aria-label={`${planes[selected].label}: abstract plane through a box, not an anatomical model`}>
   <g fill="none" stroke="currentColor" strokeWidth="2"><path d="M70 55H230L300 95V235H140L70 195Z M70 55L140 95H300 M140 95V235 M230 55V195H70 M230 195L300 235"/></g>
   <polygon points={planes[selected].points} fill="#15a6ad" fillOpacity="0.45" stroke="#00777d" strokeWidth="3"/>
   <text x="170" y="25" textAnchor="middle" fill="currentColor">Superior</text><text x="185" y="270" textAnchor="middle" fill="currentColor">Inferior</text>
  </svg>
  <p aria-live="polite">{planes[selected].description}</p>
  <figcaption>Original conceptual plane diagram · Figure GA-PLANES-01 v0.3.0 · Not to scale. Orientation and labels await medical review. Source concepts: <a href="https://openstax.org/books/anatomy-and-physiology-2e/pages/1-6-anatomical-terminology" target="_blank" rel="noreferrer">OpenStax, Anatomical terminology</a>.</figcaption>
 </figure>;
}
