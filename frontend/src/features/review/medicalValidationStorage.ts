export const MEDICAL_VALIDATION_KEY = 'pg-notebook:medical-validation:v2';
export const REVIEWER_PROFILE_KEY = 'pg-notebook:medical-reviewer-profile:v1';
export const VERIFIED_UNITS_KEY = 'pg-notebook:verified-units:v1';

export interface VerifiedUnitRecord {
  unitId: string;
  reviewerName: string;
  reviewerTitle: string;
  verifiedAt: string;
}

export type ValidationStatus = 'perfect' | 'needs_changes';

export interface MedicalValidation {
  unitId: string;
  unitTitle: string;
  sessionId: string;
  subtopicHeading: string;
  status: ValidationStatus;
  isPerfect: boolean;
  suggestion: string;
  reviewerName: string;
  reviewerTitle: string;
  validatedAt: string;
}

export interface ReviewerProfile {
  name: string;
  title: string;
}

export function readReviewerProfile(): ReviewerProfile {
  try {
    const raw = localStorage.getItem(REVIEWER_PROFILE_KEY);
    if (!raw) return { name: '', title: '' };
    const parsed = JSON.parse(raw);
    return {
      name: typeof parsed.name === 'string' ? parsed.name : '',
      title: typeof parsed.title === 'string' ? parsed.title : '',
    };
  } catch {
    return { name: '', title: '' };
  }
}

export function saveReviewerProfile(profile: ReviewerProfile): void {
  try {
    localStorage.setItem(REVIEWER_PROFILE_KEY, JSON.stringify(profile));
  } catch {
    /* storage unavailable */
  }
}

export function readAllValidations(unitId?: string): MedicalValidation[] {
  try {
    const raw = localStorage.getItem(MEDICAL_VALIDATION_KEY);
    if (!raw) return [];
    const list: unknown = JSON.parse(raw);
    if (!Array.isArray(list)) return [];
    const valid = list.filter((item): item is MedicalValidation => {
      return (
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as MedicalValidation).unitId === 'string' &&
        typeof (item as MedicalValidation).sessionId === 'string' &&
        typeof (item as MedicalValidation).subtopicHeading === 'string' &&
        typeof (item as MedicalValidation).suggestion === 'string' &&
        typeof (item as MedicalValidation).validatedAt === 'string' &&
        ((item as MedicalValidation).status === 'perfect' || (item as MedicalValidation).status === 'needs_changes')
      );
    });
    if (unitId) {
      return valid.filter((v) => v.unitId === unitId);
    }
    return valid;
  } catch {
    return [];
  }
}

export function readValidation(unitId: string, sessionId: string): MedicalValidation | null {
  const all = readAllValidations(unitId);
  return all.find((v) => v.unitId === unitId && v.sessionId === sessionId) ?? null;
}

export function saveValidation(entry: MedicalValidation): boolean {
  try {
    const existing = readAllValidations().filter(
      (v) => !(v.unitId === entry.unitId && v.sessionId === entry.sessionId)
    );
    existing.push(entry);
    localStorage.setItem(MEDICAL_VALIDATION_KEY, JSON.stringify(existing));
    if (entry.reviewerName || entry.reviewerTitle) {
      saveReviewerProfile({ name: entry.reviewerName, title: entry.reviewerTitle });
    }
    return true;
  } catch {
    return false;
  }
}

export function removeValidation(unitId: string, sessionId: string): boolean {
  try {
    const existing = readAllValidations().filter(
      (v) => !(v.unitId === unitId && v.sessionId === sessionId)
    );
    localStorage.setItem(MEDICAL_VALIDATION_KEY, JSON.stringify(existing));
    return true;
  } catch {
    return false;
  }
}

export function exportValidationsJson(unitId?: string, unitTitle?: string): void {
  const records = readAllValidations(unitId);
  const payload = {
    format: 'pg-notebook-medical-validation-v1',
    exportedAt: new Date().toISOString(),
    unitId: unitId ?? 'all',
    unitTitle: unitTitle ?? 'All Units',
    totalValidated: records.length,
    perfectCount: records.filter((r) => r.isPerfect).length,
    validations: records,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2) + '\n'], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `medical-validation-${unitId || 'all'}-${Date.now()}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function generateSummaryReportText(unitId: string, unitTitle: string): string {
  const records = readAllValidations(unitId);
  const dateStr = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
  let out = `========================================================\n`;
  out += `NEET-PG CLINICAL ANATOMY - MEDICAL VALIDATION REPORT\n`;
  out += `Topic: ${unitTitle} (${unitId})\n`;
  out += `Generated On: ${dateStr}\n`;
  out += `Total Subtopics Validated: ${records.length}\n`;
  out += `========================================================\n\n`;

  if (records.length === 0) {
    out += `No validations recorded yet for this topic.\n`;
    return out;
  }

  records.forEach((r, idx) => {
    out += `--------------------------------------------------------\n`;
    out += `[Subtopic ${idx + 1}] ${r.subtopicHeading}\n`;
    out += `Status: ${r.isPerfect ? 'PERFECT / MEDICALLY ACCURATE (APPROVED)' : 'NEEDS CHANGES / SUGGESTIONS PROVIDED'}\n`;
    out += `Reviewer: ${r.reviewerName || 'Medical Professional'} ${r.reviewerTitle ? `(${r.reviewerTitle})` : ''}\n`;
    out += `Validated At: ${new Date(r.validatedAt).toLocaleString()}\n`;
    if (r.suggestion) {
      out += `Doctor's Notes / Suggestions:\n"${r.suggestion}"\n`;
    } else {
      out += `Doctor's Notes: Verified accurate with no additional changes requested.\n`;
    }
    out += `\n`;
  });

  return out;
}

export function readVerifiedUnits(): Record<string, VerifiedUnitRecord> {
  try {
    const raw = localStorage.getItem(VERIFIED_UNITS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, VerifiedUnitRecord>) : {};
  } catch {
    return {};
  }
}

export function saveVerifiedUnitRecord(unitId: string, reviewerName: string, reviewerTitle: string): void {
  try {
    const all = readVerifiedUnits();
    all[unitId] = {
      unitId,
      reviewerName: reviewerName.trim() || 'Medical Faculty',
      reviewerTitle: reviewerTitle.trim(),
      verifiedAt: new Date().toISOString(),
    };
    localStorage.setItem(VERIFIED_UNITS_KEY, JSON.stringify(all));
  } catch {
    /* storage unavailable */
  }
}

export function removeVerifiedUnitRecord(unitId: string): void {
  try {
    const all = readVerifiedUnits();
    delete all[unitId];
    localStorage.setItem(VERIFIED_UNITS_KEY, JSON.stringify(all));
  } catch {
    /* storage unavailable */
  }
}

export function getUnitVerification(
  unitId: string,
  catalogStatus?: string,
  totalSessions?: number
): { verified: boolean; reviewerName: string; reviewerTitle: string } {
  const savedUnit = readVerifiedUnits()[unitId];
  const validations = readAllValidations(unitId);
  const firstPerfect = validations.find((v) => v.isPerfect);

  const allSessionsPerfect =
    typeof totalSessions === 'number' &&
    totalSessions > 0 &&
    validations.length >= totalSessions &&
    validations.every((v) => v.isPerfect);

  if (catalogStatus === 'medically-verified' || Boolean(savedUnit) || allSessionsPerfect) {
    return {
      verified: true,
      reviewerName: savedUnit?.reviewerName || firstPerfect?.reviewerName || 'Medical Faculty',
      reviewerTitle: savedUnit?.reviewerTitle || firstPerfect?.reviewerTitle || '',
    };
  }
  return { verified: false, reviewerName: '', reviewerTitle: '' };
}
