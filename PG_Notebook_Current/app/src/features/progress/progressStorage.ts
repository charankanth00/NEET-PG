import { readAuthSession } from '../auth/authStorage';

export const STUDENT_PROGRESS_KEY = 'pg-notebook:student-progress:v1';

export interface StudyProgressRecord {
  id: string;
  studentKey: string;
  subject: string;
  sectionTitle: string;
  unitId: string;
  unitTitle: string;
  sessionId: string;
  sessionTitle: string;
  completed: boolean;
  visits: number;
  firstVisitedAt: string;
  lastVisitedAt: string;
  completedAt: string;
}

export interface QuizAttemptRecord {
  id: string;
  studentKey: string;
  subject: string;
  subtopic: string;
  unitId: string;
  difficulty: string;
  totalQuestions: number;
  answeredQuestions: number;
  correctAnswers: number;
  percentage: number;
  source: string;
  startedAt: string;
  updatedAt: string;
}

export interface StudentProgressData {
  studentKey: string;
  study: StudyProgressRecord[];
  quizzes: QuizAttemptRecord[];
}

export interface SubtopicBreakdown {
  subtopic: string;
  unitId?: string;
  studyStatus: 'completed' | 'studied' | 'not-started';
  sessionsCompleted: number;
  sessionsStudied: number;
  quizAttempts: QuizAttemptRecord[];
  latestScore: number | null;
  bestScore: number | null;
  averageScore: number | null;
  improvementDelta: number | null;
  lastActivityAt: string;
}

export interface SubjectBreakdown {
  subject: string;
  subtopicsCompleted: number;
  subtopicsStudied: number;
  quizCount: number;
  totalAnswered: number;
  totalCorrect: number;
  averageScore: number | null;
  latestScore: number | null;
  bestScore: number | null;
  improvementDelta: number | null;
  subtopics: SubtopicBreakdown[];
}

export function getActiveStudentKey(session = readAuthSession()): string {
  if (session.user) {
    return `user:${session.user.id || session.user.email.toLowerCase()}`;
  }
  return 'guest';
}

function getLegacyEmailKey(session = readAuthSession()): string | null {
  if (!session.user?.email) return null;
  const legacy = `user:${session.user.email.toLowerCase()}`;
  const current = getActiveStudentKey(session);
  return legacy !== current ? legacy : null;
}

function readAllBuckets(): Record<string, StudentProgressData> {
  try {
    const raw = localStorage.getItem(STUDENT_PROGRESS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, StudentProgressData>) : {};
  } catch {
    return {};
  }
}

function writeStudentBucket(key: string, data: StudentProgressData): void {
  try {
    const all = readAllBuckets();
    all[key] = data;
    localStorage.setItem(STUDENT_PROGRESS_KEY, JSON.stringify(all));
  } catch {
    /* storage unavailable */
  }
}

export function migrateLocalProgressKey(oldEmailOrKey: string, newIdOrEmail: string): void {
  const srcKey = oldEmailOrKey.startsWith('user:') ? oldEmailOrKey : `user:${oldEmailOrKey.trim().toLowerCase()}`;
  const dstKey = newIdOrEmail.startsWith('user:') ? newIdOrEmail : `user:${newIdOrEmail.trim().toLowerCase()}`;
  if (!oldEmailOrKey.trim() || !newIdOrEmail.trim() || srcKey === dstKey) return;
  try {
    const all = readAllBuckets();
    const srcBucket = all[srcKey];
    if (!srcBucket) return;
    const dstBucket = all[dstKey] ?? { studentKey: dstKey, study: [], quizzes: [] };
    const studyById = new Map<string, StudyProgressRecord>();
    for (const s of [...dstBucket.study, ...srcBucket.study]) {
      studyById.set(s.id, { ...s, studentKey: dstKey });
    }
    const quizById = new Map<string, QuizAttemptRecord>();
    for (const q of [...dstBucket.quizzes, ...srcBucket.quizzes]) {
      quizById.set(q.id, { ...q, studentKey: dstKey });
    }
    all[dstKey] = {
      studentKey: dstKey,
      study: Array.from(studyById.values()),
      quizzes: Array.from(quizById.values()),
    };
    delete all[srcKey];
    localStorage.setItem(STUDENT_PROGRESS_KEY, JSON.stringify(all));
  } catch {
    /* storage unavailable */
  }
}

export function readLocalStudentProgress(studentKey = getActiveStudentKey()): StudentProgressData {
  const session = readAuthSession();
  const legacyKey = getLegacyEmailKey(session);
  if (legacyKey && studentKey === getActiveStudentKey(session)) {
    const allBefore = readAllBuckets();
    if (allBefore[legacyKey]) {
      migrateLocalProgressKey(session.user!.email, studentKey);
    }
  }
  const all = readAllBuckets();
  const bucket = all[studentKey];
  if (!bucket) {
    return { studentKey, study: [], quizzes: [] };
  }
  return {
    studentKey,
    study: Array.isArray(bucket.study) ? bucket.study : [],
    quizzes: Array.isArray(bucket.quizzes) ? bucket.quizzes : [],
  };
}

export async function fetchAndSyncProgress(studentKey = getActiveStudentKey()): Promise<StudentProgressData> {
  const local = readLocalStudentProgress(studentKey);
  const session = readAuthSession();
  if (!session.user || !session.token) {
    return local;
  }
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 2000);
  try {
    const response = await fetch(`/api/progress`, {
      headers: {
        Authorization: `Bearer ${session.token}`,
      },
      signal: controller.signal,
      cache: 'no-store',
    });
    const contentType = response.headers.get('Content-Type') || '';
    if (!response.ok || !contentType.includes('application/json')) {
      return local;
    }
    const remote = (await response.json()) as StudentProgressData;
    // Merge remote & local keeping latest updated records
    const studyMap = new Map<string, StudyProgressRecord>();
    for (const item of [...local.study, ...(remote.study || [])]) {
      const existing = studyMap.get(item.id);
      if (!existing || item.lastVisitedAt >= existing.lastVisitedAt) {
        studyMap.set(item.id, {
          ...item,
          completed: Boolean(item.completed || existing?.completed),
        });
      }
    }
    const quizMap = new Map<string, QuizAttemptRecord>();
    for (const q of [...local.quizzes, ...(remote.quizzes || [])]) {
      const existing = quizMap.get(q.id);
      if (!existing || q.updatedAt >= existing.updatedAt) {
        quizMap.set(q.id, q);
      }
    }
    const merged: StudentProgressData = {
      studentKey,
      study: Array.from(studyMap.values()).sort((a, b) => b.lastVisitedAt.localeCompare(a.lastVisitedAt)),
      quizzes: Array.from(quizMap.values()).sort((a, b) => a.startedAt.localeCompare(b.startedAt)),
    };
    writeStudentBucket(studentKey, merged);
    return merged;
  } catch {
    return local;
  } finally {
    window.clearTimeout(timer);
  }
}

async function postProgressSync(endpoint: string, payload: unknown): Promise<void> {
  const session = readAuthSession();
  if (!session.user || !session.token) return;
  try {
    await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.token}`,
      },
      body: JSON.stringify(payload),
    });
  } catch {
    /* backend offline; local storage already updated */
  }
}

export function recordSubtopicStudy(params: {
  subject: string;
  sectionTitle?: string;
  unitId: string;
  unitTitle: string;
  sessionId: string;
  sessionTitle: string;
  completed?: boolean;
}): StudyProgressRecord {
  const studentKey = getActiveStudentKey();
  const data = readLocalStudentProgress(studentKey);
  const now = new Date().toISOString();
  const id = `${studentKey}:${params.unitId}:${params.sessionId}`;
  const existingIndex = data.study.findIndex(
    (s) => s.unitId === params.unitId && s.sessionId === params.sessionId
  );
  const existing = existingIndex >= 0 ? data.study[existingIndex] : null;

  let completed = existing?.completed ?? false;
  let completedAt = existing?.completedAt ?? '';
  if (params.completed === true) {
    completed = true;
    completedAt = existing?.completedAt || now;
  } else if (params.completed === false) {
    completed = false;
    completedAt = '';
  }

  const record: StudyProgressRecord = {
    id,
    studentKey,
    subject: params.subject || 'Anatomy',
    sectionTitle: params.sectionTitle || '',
    unitId: params.unitId,
    unitTitle: params.unitTitle,
    sessionId: params.sessionId,
    sessionTitle: params.sessionTitle,
    completed,
    visits: (existing?.visits ?? 0) + 1,
    firstVisitedAt: existing?.firstVisitedAt || now,
    lastVisitedAt: now,
    completedAt,
  };

  if (existingIndex >= 0) {
    data.study[existingIndex] = record;
  } else {
    data.study.unshift(record);
  }
  writeStudentBucket(studentKey, data);

  void postProgressSync('/api/progress/study', {
    studentKey,
    subject: record.subject,
    sectionTitle: record.sectionTitle,
    unitId: record.unitId,
    unitTitle: record.unitTitle,
    sessionId: record.sessionId,
    sessionTitle: record.sessionTitle,
    completed: params.completed,
  });

  return record;
}

export function upsertQuizAttempt(params: {
  id: string;
  subject: string;
  subtopic: string;
  unitId?: string;
  difficulty: string;
  totalQuestions: number;
  answeredQuestions: number;
  correctAnswers: number;
  source: string;
  startedAt: string;
}): QuizAttemptRecord {
  const studentKey = getActiveStudentKey();
  const data = readLocalStudentProgress(studentKey);
  const now = new Date().toISOString();
  const answered = Math.max(0, params.answeredQuestions);
  const correct = Math.max(0, Math.min(answered, params.correctAnswers));
  const percentage = answered > 0 ? Math.round((correct / answered) * 1000) / 10 : 0;

  const record: QuizAttemptRecord = {
    id: params.id,
    studentKey,
    subject: params.subject || 'Anatomy',
    subtopic: params.subtopic.trim() || 'General',
    unitId: params.unitId || '',
    difficulty: params.difficulty || 'moderate',
    totalQuestions: Math.max(1, params.totalQuestions),
    answeredQuestions: answered,
    correctAnswers: correct,
    percentage,
    source: params.source || 'bank',
    startedAt: params.startedAt,
    updatedAt: now,
  };

  const idx = data.quizzes.findIndex((q) => q.id === params.id);
  if (idx >= 0) {
    data.quizzes[idx] = record;
  } else {
    data.quizzes.push(record);
  }
  writeStudentBucket(studentKey, data);

  void postProgressSync('/api/progress/quiz', record);
  return record;
}

export function clearStudentProgress(studentKey = getActiveStudentKey()): void {
  writeStudentBucket(studentKey, { studentKey, study: [], quizzes: [] });
  void postProgressSync('/api/progress/clear', { studentKey });
}

export function buildSubjectBreakdown(data: StudentProgressData): SubjectBreakdown[] {
  const subjectsMap = new Map<
    string,
    {
      studyItems: StudyProgressRecord[];
      quizItems: QuizAttemptRecord[];
    }
  >();

  const ensureSubject = (subj: string) => {
    const key = subj.trim() || 'Anatomy';
    if (!subjectsMap.has(key)) {
      subjectsMap.set(key, { studyItems: [], quizItems: [] });
    }
    return subjectsMap.get(key)!;
  };

  for (const s of data.study) {
    ensureSubject(s.subject).studyItems.push(s);
  }
  for (const q of data.quizzes) {
    ensureSubject(q.subject).quizItems.push(q);
  }

  const subjects: SubjectBreakdown[] = [];

  for (const [subject, bucket] of subjectsMap.entries()) {
    const subtopicMap = new Map<
      string,
      {
        subtopic: string;
        unitId?: string;
        study: StudyProgressRecord[];
        quizzes: QuizAttemptRecord[];
      }
    >();

    const ensureSubtopic = (name: string, unitId?: string) => {
      const normalized = name.trim() || 'General';
      const mapKey = normalized.toLowerCase();
      if (!subtopicMap.has(mapKey)) {
        subtopicMap.set(mapKey, { subtopic: normalized, unitId, study: [], quizzes: [] });
      } else if (unitId && !subtopicMap.get(mapKey)!.unitId) {
        subtopicMap.get(mapKey)!.unitId = unitId;
      }
      return subtopicMap.get(mapKey)!;
    };

    for (const st of bucket.studyItems) {
      ensureSubtopic(st.unitTitle, st.unitId).study.push(st);
    }
    for (const qz of bucket.quizItems) {
      ensureSubtopic(qz.subtopic, qz.unitId || undefined).quizzes.push(qz);
    }

    const subtopics: SubtopicBreakdown[] = [];
    for (const entry of subtopicMap.values()) {
      const sessionsCompleted = entry.study.filter((x) => x.completed).length;
      const sessionsStudied = entry.study.length;
      const studyStatus: SubtopicBreakdown['studyStatus'] =
        sessionsCompleted > 0 ? 'completed' : sessionsStudied > 0 ? 'studied' : 'not-started';

      const orderedQuizzes = [...entry.quizzes].sort((a, b) => a.startedAt.localeCompare(b.startedAt));
      const answeredQuizzes = orderedQuizzes.filter((q) => q.answeredQuestions > 0);
      const scores = answeredQuizzes.map((q) => q.percentage);
      const latestScore = scores.length > 0 ? scores[scores.length - 1] : null;
      const bestScore = scores.length > 0 ? Math.max(...scores) : null;
      const averageScore =
        scores.length > 0 ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10 : null;
      const improvementDelta =
        scores.length >= 2 ? Math.round((scores[scores.length - 1] - scores[0]) * 10) / 10 : null;

      const dates = [
        ...entry.study.map((s) => s.lastVisitedAt),
        ...orderedQuizzes.map((q) => q.updatedAt),
      ].sort();
      const lastActivityAt = dates[dates.length - 1] || '';

      subtopics.push({
        subtopic: entry.subtopic,
        unitId: entry.unitId,
        studyStatus,
        sessionsCompleted,
        sessionsStudied,
        quizAttempts: orderedQuizzes,
        latestScore,
        bestScore,
        averageScore,
        improvementDelta,
        lastActivityAt,
      });
    }

    subtopics.sort((a, b) => b.lastActivityAt.localeCompare(a.lastActivityAt));

    const answeredAll = [...bucket.quizItems]
      .filter((q) => q.answeredQuestions > 0)
      .sort((a, b) => a.startedAt.localeCompare(b.startedAt));
    const totalAnswered = answeredAll.reduce((acc, q) => acc + q.answeredQuestions, 0);
    const totalCorrect = answeredAll.reduce((acc, q) => acc + q.correctAnswers, 0);
    const scoresAll = answeredAll.map((q) => q.percentage);

    subjects.push({
      subject,
      subtopicsCompleted: subtopics.filter((st) => st.studyStatus === 'completed').length,
      subtopicsStudied: subtopics.filter((st) => st.studyStatus !== 'not-started').length,
      quizCount: answeredAll.length,
      totalAnswered,
      totalCorrect,
      averageScore: totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 1000) / 10 : null,
      latestScore: scoresAll.length > 0 ? scoresAll[scoresAll.length - 1] : null,
      bestScore: scoresAll.length > 0 ? Math.max(...scoresAll) : null,
      improvementDelta:
        scoresAll.length >= 2 ? Math.round((scoresAll[scoresAll.length - 1] - scoresAll[0]) * 10) / 10 : null,
      subtopics,
    });
  }

  subjects.sort((a, b) => b.quizCount + b.subtopicsStudied - (a.quizCount + a.subtopicsStudied));
  return subjects;
}
