"""Isolated quick-review interaction tests; no provider requests or real review records."""
from pathlib import Path
import json,os
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[2];QA=ROOT/'Project_Logs/qa';QA.mkdir(parents=True,exist_ok=True)
BASE=os.environ.get('PG_FRONTEND_URL','http://127.0.0.1:5174');KEY='pg-notebook:anonymous-review:v1';checks=[]
def passed(s):checks.append(s);print('PASS:',s,flush=True)
with sync_playwright() as p:
 b=p.chromium.launch();ctx=b.new_context(viewport={'width':1440,'height':1000},accept_downloads=True);page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(BASE+'/#/study/ANAT-S02-C01-U01');page.get_by_role('button',name='Review this session',exact=True).click()
 page.get_by_role('radio',name='Needs changes',exact=True).check();page.get_by_role('checkbox',name='Missing detail',exact=True).check();page.get_by_label('Suggestions (optional)').fill('TEST FIXTURE: expand the attachment table.')
 expect(page.locator('.review-form [role=status]')).to_have_text('Saved automatically in this browser.')
 page.reload();page.get_by_role('button',name='Review this session',exact=True).click()
 expect(page.get_by_role('radio',name='Needs changes',exact=True)).to_be_checked();expect(page.get_by_label('Suggestions (optional)')).to_have_value('TEST FIXTURE: expand the attachment table.')
 passed('Choices, quick flags and suggestions save immediately and survive reload')
 page.get_by_role('button',name='Session 2 Scapula osteology').click();expect(page.get_by_role('radio',name='Needs changes',exact=True)).not_to_be_checked();expect(page.get_by_label('Suggestions (optional)')).to_have_value('')
 page.get_by_role('radio',name='OK',exact=True).check();page.get_by_role('button',name='Quick Revision',exact=True).click();expect(page.get_by_role('radio',name='OK',exact=True)).not_to_be_checked()
 page.get_by_role('radio',name='Needs specialist review',exact=True).check();page.get_by_role('button',name='Detailed Study',exact=True).click();expect(page.get_by_role('radio',name='OK',exact=True)).to_be_checked()
 passed('Separate session/view feedback; review panel stays open while navigating')
 with page.expect_download() as event:page.get_by_role('button',name='Download all feedback').click()
 export=json.loads(Path(event.value.path()).read_text());assert len(export['reviews'])==3
 assert all('contentSha256' in r and 'name' not in r and 'reviewer' not in r for r in export['reviews'])
 assert all(r['unitId']=='ANAT-S02-C01-U01' for r in export['reviews'])
 passed('Export includes exact content versions and anonymous feedback only')
 page.get_by_role('button',name='Delete this feedback',exact=True).click();page.get_by_role('button',name='Cancel deletion').click();expect(page.get_by_role('radio',name='OK',exact=True)).to_be_checked()
 page.get_by_role('button',name='Delete this feedback',exact=True).click();page.get_by_role('button',name='Confirm delete this feedback').click();expect(page.get_by_role('radio',name='OK',exact=True)).not_to_be_checked()
 assert len(page.evaluate('(key)=>JSON.parse(localStorage.getItem(key))',KEY))==2
 passed('Scoped deletion requires confirmation and leaves other feedback intact')
 page.goto(BASE+'/#/study/ANAT-S02-C01-U02');page.get_by_role('button',name='Review this session',exact=True).click();expect(page.get_by_role('radio',name='Needs changes',exact=True)).not_to_be_checked()
 page.goto(BASE+'/#/study/ANAT-S02-C02-U04');page.get_by_role('button',name='Review this session',exact=True).click();page.get_by_role('radio',name='OK',exact=True).check();page.get_by_role('button',name='Medical Lab',exact=True).click();expect(page.get_by_role('radio',name='OK',exact=True)).not_to_be_checked()
 page.get_by_role('radio',name='Needs changes',exact=True).check();page.get_by_role('checkbox',name='Diagram issue',exact=True).check()
 passed('Other lessons and pilot Medical Lab use separate review contexts')
 page.goto(BASE+'/#/study/ANAT-S02-C01-U01')
 page.evaluate('(key)=>{let rows=JSON.parse(localStorage.getItem(key));rows[0].contentSha256="old-version";localStorage.setItem(key,JSON.stringify(rows));}',KEY)
 page.reload();page.get_by_role('button',name='Review this session',exact=True).click();expect(page.get_by_text('Older feedback exists for a previous content version. Please review this version again.')).to_be_visible();expect(page.get_by_role('radio',name='Needs changes',exact=True)).not_to_be_checked()
 passed('Stale feedback is not carried forward as a current-version decision')
 page.emulate_media(media='print');expect(page.locator('.quick-review')).to_be_hidden();page.emulate_media(media='screen')
 page.screenshot(path=str(QA/'quick-review-desktop.png'),full_page=False)
 passed('Review controls and suggestions are excluded from student printouts')
 mobile=b.new_context(viewport={'width':390,'height':844},has_touch=True);mp=mobile.new_page();mp.goto(BASE+'/#/study/ANAT-S02-C01-U03');mp.get_by_role('button',name='Review this session',exact=True).tap();mp.get_by_role('radio',name='OK',exact=True).tap();expect(mp.get_by_role('radio',name='OK',exact=True)).to_be_checked();assert mp.evaluate('document.documentElement.scrollWidth <= innerWidth + 2');mp.screenshot(path=str(QA/'quick-review-mobile.png'),full_page=True);mobile.close()
 passed('Phone touch controls work without horizontal overflow')
 blocked=b.new_context(accept_downloads=True);blocked.add_init_script('Storage.prototype.setItem=function(){throw new Error("TEST storage blocked")};');bp=blocked.new_page();bp.goto(BASE+'/#/study/ANAT-S02-C01-U04');bp.get_by_role('button',name='Review this session',exact=True).click();bp.get_by_role('radio',name='Needs changes',exact=True).check();expect(bp.locator('.review-form [role=status]')).to_contain_text('Could not save');bp.get_by_label('Suggestions (optional)').fill('TEST unsaved note')
 with bp.expect_download() as event:bp.get_by_role('button',name='Download all feedback').click()
 data=json.loads(Path(event.value.path()).read_text());assert data['reviews'][0]['suggestion']=='TEST unsaved note';blocked.close()
 passed('Storage failure is visible and current feedback can still be downloaded')
 assert not errors,errors
 passed('No uncaught JavaScript errors')
 ctx.close();b.close()
(QA/'quick-review-browser-results.json').write_text(json.dumps({'passed':len(checks),'checks':checks,'scope':'Isolated Chromium profiles; synthetic feedback only'},indent=2)+'\n')
