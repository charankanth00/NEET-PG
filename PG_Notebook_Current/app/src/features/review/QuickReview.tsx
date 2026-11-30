import { useId, useState } from 'react';
import audit from '../content/contentAudit.json';
import { contextKey, downloadFeedback, issueOptions, readFeedback, removeFeedback, saveFeedback, type Feedback, type ReviewContext } from './reviewStorage';
type Props = Omit<ReviewContext,'contentSha256'|'version'>;
export function QuickReview(props: Props) {
 const [open,setOpen]=useState(false);
 const record=audit.units.find(r=>r.unitId===props.unitId);
 const panelId=useId();
 if(!record?.contentSha256)return null;
 const context={...props,version:record.version,contentSha256:record.contentSha256};
 return <section className="quick-review no-print" aria-label="Anonymous content review">
  <button className="learning-control" aria-expanded={open} aria-controls={panelId} onClick={()=>setOpen(v=>!v)}>{open?'Close quick review':'Review this session'}</button>
  <div id={panelId}>{open&&<ReviewForm key={contextKey(context)} context={context}/>}</div>
 </section>;
}
function ReviewForm({context}:{context:ReviewContext}) {
 const group=useId();
 const saved=readFeedback().find(r=>contextKey(r)===contextKey(context));
 const [feedback,setFeedback]=useState<Feedback>(()=>saved??{...context,decision:'',issues:[],suggestion:'',updatedAt:''});
 const [message,setMessage]=useState(saved?'Saved feedback restored.':'Choose an option. Suggestions are optional.');
 const [storageFailed,setStorageFailed]=useState(false);
 const [confirmClear,setConfirmClear]=useState(false);
 const outdated=readFeedback().some(r=>r.unitId===context.unitId&&r.sessionId===context.sessionId&&r.mode===context.mode&&contextKey(r)!==contextKey(context));
 function update(patch:Partial<Feedback>) {
  const next={...feedback,...patch,updatedAt:new Date().toISOString()};setFeedback(next);
  const success=saveFeedback(next);setStorageFailed(!success);setMessage(success?'Saved automatically in this browser.':'Could not save in this browser. Download feedback before leaving this session.');
 }
 function exportAll() {
  const records=readFeedback().filter(r=>contextKey(r)!==contextKey(context));
  if(feedback.updatedAt)records.push(feedback);
  downloadFeedback(records);setMessage('Feedback downloaded. Share this file with the project owner.');
 }
 function clear() {
  if(!confirmClear){setConfirmClear(true);return;}
  const success=removeFeedback(context);
  if(success){setFeedback({...context,decision:'',issues:[],suggestion:'',updatedAt:''});setStorageFailed(false);setMessage('Feedback for this session and view deleted.');}
  else setMessage('Could not delete the saved feedback. Browser storage is unavailable.');
  setConfirmClear(false);
 }
 return <div className="review-form">
  <h2>Quick content review</h2><p><strong>{context.sessionTitle}</strong> · {context.mode==='study'?'Detailed Study':context.mode==='revision'?'Quick Revision':'Medical Lab'}</p>
  <p className="review-help">Anonymous feedback for this session and view. Saved on this browser only; it does not publish or approve the whole lesson.</p>
  {outdated&&<p className="notice">Older feedback exists for a previous content version. Please review this version again.</p>}
  <fieldset><legend>Is this content correct?</legend><div className="review-options">{([['ok','OK'],['changes','Needs changes'],['specialist','Needs specialist review']] as const).map(([value,label])=><label key={value} className={`review-option ${feedback.decision===value?'chosen':''}`}><input type="radio" name={group} value={value} checked={feedback.decision===value} onChange={()=>update({decision:value})}/><span>{label}</span></label>)}</div></fieldset>
  <fieldset><legend>Quick flags (optional)</legend><div className="review-flags">{issueOptions.map(issue=><label key={issue}><input type="checkbox" checked={feedback.issues.includes(issue)} onChange={()=>update({issues:feedback.issues.includes(issue)?feedback.issues.filter(i=>i!==issue):[...feedback.issues,issue]})}/>{issue}</label>)}</div></fieldset>
  <label className="review-suggestion">Suggestions (optional)<textarea rows={3} maxLength={2000} value={feedback.suggestion} placeholder="A short correction or missing point. Please leave out names and personal details." onChange={e=>update({suggestion:e.target.value})}/></label>
  <p className={storageFailed?'notice':'review-help'} role="status">{message}</p>
  <div className="practice-actions"><button className="learning-control" onClick={exportAll} disabled={!feedback.updatedAt&&!readFeedback().length}>Download all feedback</button><button className="learning-control" onClick={clear} disabled={!feedback.updatedAt}>{confirmClear?'Confirm delete this feedback':'Delete this feedback'}</button>{confirmClear&&<button className="learning-control" onClick={()=>setConfirmClear(false)}>Cancel deletion</button>}</div>
 </div>;
}
