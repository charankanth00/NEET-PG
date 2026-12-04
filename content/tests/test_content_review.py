import copy
import importlib.util
from pathlib import Path
import unittest
ROOT=Path(__file__).resolve().parents[2]
spec=importlib.util.spec_from_file_location('phase3',ROOT/'scripts/audit_phase3.py')
module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module)
class ReviewGateTests(unittest.TestCase):
 def setUp(self):
  self.lesson={'unitId':'fixture','version':'1','text':'first'}
  self.digest=module.fingerprint(self.lesson,[])
  self.review={'unitId':'fixture','version':'1','contentSha256':self.digest,'reviewerId':'test-reviewer','credentialCheckConfirmedByOwner':True,'reviewedOn':'2020-01-01','decision':'approved','evidence':'TEST FIXTURE — no actual medical approval','checks':{key:True for key in module.CHECKS}}
 def valid(self,r):return module.valid_review(r,'fixture','1',self.digest)
 def test_complete_record_is_structurally_accepted(self):self.assertTrue(self.valid(self.review))
 def test_missing_anonymous_reference_or_private_check_rejected(self):
  r=copy.deepcopy(self.review);r['reviewerId']=' ';self.assertFalse(self.valid(r))
  r=copy.deepcopy(self.review);r['credentialCheckConfirmedByOwner']=False;self.assertFalse(self.valid(r))
 def test_stale_version_and_hash_rejected(self):
  for key in ('version','contentSha256','unitId'):
   r=copy.deepcopy(self.review);r[key]='stale';self.assertFalse(self.valid(r))
 def test_changed_content_or_figure_invalidates_digest(self):
  self.assertNotEqual(self.digest,module.fingerprint(dict(self.lesson,text='changed'),[]))
  self.assertNotEqual(self.digest,module.fingerprint(self.lesson,[{'fileSha256':'changed'}]))
 def test_incomplete_or_nonboolean_checks_rejected(self):
  for field in module.CHECKS:
   r=copy.deepcopy(self.review);r['checks'][field]='true';self.assertFalse(self.valid(r))
 def test_future_or_invalid_dates_rejected(self):
  for value in ('2999-01-01','yesterday','',None):
   r=copy.deepcopy(self.review);r['reviewedOn']=value;self.assertFalse(self.valid(r))
 def test_changes_requested_and_no_evidence_rejected(self):
  r=copy.deepcopy(self.review);r['decision']='changes-requested';self.assertFalse(self.valid(r))
  r=copy.deepcopy(self.review);r['evidence']='';self.assertFalse(self.valid(r))
 def test_current_inventory_does_not_claim_completion(self):
  a=module.audit();self.assertEqual(a['summary']['plannedUnits'],293)
  self.assertEqual(a['summary']['draftUnits'],29);self.assertEqual(a['summary']['notDraftedUnits'],264)
  self.assertEqual(a['summary']['approvedUnits'],0);self.assertFalse(a['summary']['phase3Complete'])
  self.assertFalse(a['summary']['fullCompetencyAuditComplete'])
 def test_coverage_rows_unique_and_all_have_gaps(self):
  rows=module.audit()['units'];self.assertEqual(len({r['unitId'] for r in rows}),293)
  self.assertTrue(all(r['coverageGaps'] for r in rows))
if __name__=='__main__':unittest.main()
