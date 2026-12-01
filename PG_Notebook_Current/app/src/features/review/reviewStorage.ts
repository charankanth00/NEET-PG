import { getActiveStudentKey } from '../progress/progressStorage';

export const REVIEW_KEY = 'pg-notebook:anonymous-review:v1';
function userReviewKey(): string {
  return `${REVIEW_KEY}:${getActiveStudentKey()}`;
}
export const decisions = ['ok', 'changes', 'specialist'] as const;
export const issueOptions = ['Incorrect fact', 'Missing detail', 'Unclear explanation', 'Reference issue', 'Diagram issue', 'Recall answer issue'] as const;
export type Decision = typeof decisions[number];
export type ReviewContext = { unitId: string; title: string; sessionId: string; sessionTitle: string; mode: string; version: string; contentSha256: string };
export type Feedback = ReviewContext & { decision: Decision | ''; issues: string[]; suggestion: string; updatedAt: string };
export function contextKey(c: ReviewContext) { return [c.unitId,c.sessionId,c.mode,c.version,c.contentSha256].join(':'); }
export function readFeedback(): Feedback[] {
 try {
  const data: unknown = JSON.parse(localStorage.getItem(userReviewKey()) ?? '[]');
  if (!Array.isArray(data)) return [];
  return data.filter((v): v is Feedback => Boolean(v && typeof v === 'object' &&
   ['unitId','title','sessionId','sessionTitle','mode','version','contentSha256','suggestion','updatedAt'].every(k=>typeof v[k]==='string') &&
   (v.decision==='' || decisions.includes(v.decision)) && Array.isArray(v.issues) && v.issues.every((x: unknown)=>typeof x==='string' && (issueOptions as readonly string[]).includes(x)) && v.suggestion.length<=2000)).slice(-1000).map(v=>({unitId:v.unitId,title:v.title,sessionId:v.sessionId,sessionTitle:v.sessionTitle,mode:v.mode,version:v.version,contentSha256:v.contentSha256,decision:v.decision,issues:[...v.issues],suggestion:v.suggestion,updatedAt:v.updatedAt}));
 } catch { return []; }
}
export function saveFeedback(record: Feedback): boolean {
 try {
  const all=readFeedback().filter(r=>contextKey(r)!==contextKey(record));
  all.push(record);localStorage.setItem(userReviewKey(),JSON.stringify(all.slice(-1000)));return true;
 } catch { return false; }
}
export function removeFeedback(context: ReviewContext): boolean {
 try {localStorage.setItem(userReviewKey(),JSON.stringify(readFeedback().filter(r=>contextKey(r)!==contextKey(context))));return true;}catch{return false;}
}
export function downloadFeedback(records: Feedback[]) {
 const payload={format:'pg-notebook-anonymous-feedback-v1',notice:'Anonymous session feedback; not publication approval.',reviews:records};
 const url=URL.createObjectURL(new Blob([JSON.stringify(payload,null,2)+'\n'],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download='pg-notebook-review-feedback.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
