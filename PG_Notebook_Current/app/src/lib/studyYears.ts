import { catalog } from './catalog';
import { HIGH_YIELD_SUBJECT_MODULES } from '../features/practice/medicalCurriculum';

export type StudyYearId = '1' | '2' | '3' | '4';

export interface StudyYearConfig {
  id: StudyYearId;
  ordinalLabel: string;
  phaseLabel: string;
  subtitle: string;
  description: string;
  subjects: string[];
}

export const STUDY_YEARS: StudyYearConfig[] = [
  {
    id: '1',
    ordinalLabel: 'First Year',
    phaseLabel: 'PHASE I · PRE-CLINICAL',
    subtitle: 'Foundational Human Structure & Function',
    description:
      'Anatomy (complete 12-section syllabus & interactive study modules), Physiology, and Biochemistry.',
    subjects: ['Anatomy', 'Physiology', 'Biochemistry'],
  },
  {
    id: '2',
    ordinalLabel: 'Second Year',
    phaseLabel: 'PHASE II · PARA-CLINICAL',
    subtitle: 'Disease Mechanisms & Therapeutics',
    description:
      'Pathology, Pharmacology, and Microbiology high-yield modules, clinical correlations, and MCQ banks.',
    subjects: ['Pathology', 'Pharmacology', 'Microbiology'],
  },
  {
    id: '3',
    ordinalLabel: 'Third Year',
    phaseLabel: 'PHASE III PART I · CLINICAL ENT & PREVENTIVE',
    subtitle: 'Community Health, Forensics & Special Senses',
    description:
      'Forensic Medicine, Community Medicine (PSM), ENT, and Ophthalmology clinical topics and practice.',
    subjects: ['Forensic Medicine', 'Community Medicine', 'ENT', 'Ophthalmology'],
  },
  {
    id: '4',
    ordinalLabel: 'Fourth Year',
    phaseLabel: 'PHASE III PART II · FINAL CLINICAL',
    subtitle: 'Core Medicine, Surgery & Allied Specialties',
    description:
      'General Medicine, General Surgery, Obstetrics & Gynaecology, Pediatrics, Orthopedics, and allied disciplines.',
    subjects: [
      'General Medicine',
      'General Surgery',
      'Obstetrics & Gynaecology',
      'Pediatrics',
      'Orthopedics',
      'Dermatology',
      'Psychiatry',
      'Radiology',
      'Anesthesiology',
    ],
  },
];

export const studyYearsById = new Map<string, StudyYearConfig>(STUDY_YEARS.map((y) => [y.id, y]));

export function getSubjectModuleCount(subject: string): number {
  if (subject === 'Anatomy') {
    return catalog.units.length;
  }
  return HIGH_YIELD_SUBJECT_MODULES[subject]?.length ?? 0;
}

export function getYearStats(year: StudyYearConfig): {
  subjectCount: number;
  moduleCount: number;
} {
  const moduleCount = year.subjects.reduce((sum, subj) => sum + getSubjectModuleCount(subj), 0);
  return {
    subjectCount: year.subjects.length,
    moduleCount,
  };
}
