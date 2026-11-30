/** Browser-only reading position, never evidence of study completion or mastery. */
export type LearningMode = 'study' | 'revision' | 'lab' | 'spotters' | 'scenarios';
export type LearningPosition = { sessionId: string; mode: LearningMode };
const prefix = 'pg-notebook:learning-position:v1:';
export function readLearningPosition(unitId: string, sessionIds: readonly string[]): LearningPosition {
  const fallback: LearningPosition = { sessionId: sessionIds[0] ?? '', mode: 'study' };
  try {
    const value: unknown = JSON.parse(localStorage.getItem(prefix + unitId) ?? 'null');
    if (!value || typeof value !== 'object') return fallback;
    const saved = value as Record<string, unknown>;
    const validModes: LearningMode[] = ['study', 'revision', 'lab', 'spotters', 'scenarios'];
    return {
      sessionId: typeof saved.sessionId === 'string' && sessionIds.includes(saved.sessionId) ? saved.sessionId : fallback.sessionId,
      mode: typeof saved.mode === 'string' && validModes.includes(saved.mode as LearningMode) ? (saved.mode as LearningMode) : 'study',
    };
  } catch { return fallback; }
}
export function saveLearningPosition(unitId: string, position: LearningPosition): boolean {
  try {
    localStorage.setItem(prefix + unitId, JSON.stringify(position));
    return true;
  } catch { return false; }
}
