import { getActiveStudentKey } from '../progress/progressStorage';

/** Browser-only reading position scoped per user, never evidence of study completion or mastery. */
export type LearningMode = 'study' | 'revision' | 'lab' | 'spotters' | 'scenarios' | 'audio';
export type LearningPosition = { sessionId: string; mode: LearningMode };
const prefix = 'pg-notebook:learning-position:v1:';
function positionKey(unitId: string): string {
  return `${prefix}${getActiveStudentKey()}:${unitId}`;
}
export function readLearningPosition(unitId: string, sessionIds: readonly string[]): LearningPosition {
  const fallback: LearningPosition = { sessionId: sessionIds[0] ?? '', mode: 'study' };
  try {
    const value: unknown = JSON.parse(localStorage.getItem(positionKey(unitId)) ?? 'null');
    if (!value || typeof value !== 'object') return fallback;
    const saved = value as Record<string, unknown>;
    const validModes: LearningMode[] = ['study', 'revision', 'lab', 'spotters', 'scenarios', 'audio'];
    return {
      sessionId: typeof saved.sessionId === 'string' && sessionIds.includes(saved.sessionId) ? saved.sessionId : fallback.sessionId,
      mode: typeof saved.mode === 'string' && validModes.includes(saved.mode as LearningMode) ? (saved.mode as LearningMode) : 'study',
    };
  } catch { return fallback; }
}
export function saveLearningPosition(unitId: string, position: LearningPosition): boolean {
  try {
    localStorage.setItem(positionKey(unitId), JSON.stringify(position));
    return true;
  } catch { return false; }
}
