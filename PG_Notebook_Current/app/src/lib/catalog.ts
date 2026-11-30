import inventory from '../data/anatomy-plan.json';
export const catalog = inventory;
export type Unit = (typeof inventory.units)[number];
export type Chapter = (typeof inventory.chapters)[number];
export type Section = (typeof inventory.sections)[number];
export const chaptersById = new Map(inventory.chapters.map(ch => [ch.id, ch]));
export const unitsById = new Map(inventory.units.map(unit => [unit.id, unit]));
export const sectionsById = new Map(inventory.sections.map(section => [section.id, section]));
export function locationFor(unit: Unit) {
  const chapter = chaptersById.get(unit.chapterId);
  const section = chapter ? sectionsById.get(chapter.sectionId) : undefined;
  return { chapter, section };
}
