/** Connectivity only. Coordinates are an original schematic layout, not patient anatomy. */
export type PlexusNode = { id: string; label: string; group: string; x: number; y: number; z: number };
export const plexusNodes: PlexusNode[] = [
  ...['C5','C6','C7','C8','T1'].map((id, i) => ({ id, label: id, group: 'Roots', x: 50, y: 65 + i * 80, z: 0 })),
  { id:'upper', label:'Superior trunk', group:'Trunks', x:205,y:105,z:0 },
  { id:'middle', label:'Middle trunk', group:'Trunks', x:205,y:225,z:0 },
  { id:'lower', label:'Inferior trunk', group:'Trunks', x:205,y:345,z:0 },
  ...['upper','middle','lower'].flatMap((trunk, i) => [
    { id:`${trunk}-a`,label:`${trunk} anterior`,group:'Divisions',x:360,y:80+i*120,z:60 },
    { id:`${trunk}-p`,label:`${trunk} posterior`,group:'Divisions',x:360,y:130+i*120,z:-60 },
  ]),
  { id:'lateral',label:'Lateral cord',group:'Cords',x:520,y:110,z:50 },
  { id:'posterior',label:'Posterior cord',group:'Cords',x:520,y:225,z:-70 },
  { id:'medial',label:'Medial cord',group:'Cords',x:520,y:345,z:40 },
  ...['Musculocutaneous','Axillary','Radial','Median','Ulnar'].map((label, i) => ({ id:label.toLowerCase(),label,group:'Branches',x:700,y:50+i*90,z:0 })),
];
export const plexusEdges: [string,string][] = [
  ['C5','upper'],['C6','upper'],['C7','middle'],['C8','lower'],['T1','lower'],
  ...['upper','middle','lower'].flatMap(trunk => [[trunk,`${trunk}-a`],[trunk,`${trunk}-p`]] as [string,string][]),
  ['upper-a','lateral'],['middle-a','lateral'],['lower-a','medial'],
  ['upper-p','posterior'],['middle-p','posterior'],['lower-p','posterior'],
  ['lateral','musculocutaneous'],['lateral','median'],['medial','median'],['medial','ulnar'],['posterior','axillary'],['posterior','radial'],
];
export function upstreamPath(id: string) {
  const nodes = new Set([id]);
  for (let i = 0; i < plexusNodes.length; i++) {
    for (const [from,to] of plexusEdges) if (nodes.has(to)) nodes.add(from);
  }
  return nodes;
}
