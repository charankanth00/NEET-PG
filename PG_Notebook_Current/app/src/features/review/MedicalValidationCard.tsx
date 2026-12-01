import React, { useState, useEffect } from 'react';
import {
  readValidation,
  saveValidation,
  removeValidation,
  readReviewerProfile,
  type MedicalValidation,
  type ValidationStatus,
} from './medicalValidationStorage';
import { readAuthSession } from '../auth/authStorage';

interface Props {
  unitId: string;
  unitTitle: string;
  sessionId: string;
  sessionHeading: string;
  onValidationChange?: (validation: MedicalValidation | null) => void;
}

export const MedicalValidationCard: React.FC<Props> = ({
  unitId,
  unitTitle,
  sessionId,
  sessionHeading,
  onValidationChange,
}) => {
  const [existing, setExisting] = useState<MedicalValidation | null>(() =>
    readValidation(unitId, sessionId)
  );
  const [isEditing, setIsEditing] = useState(false);

  // Form states
  const [status, setStatus] = useState<ValidationStatus>('perfect');
  const [suggestion, setSuggestion] = useState('');
  const [reviewerName, setReviewerName] = useState('');
  const [reviewerTitle, setReviewerTitle] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const activeFaculty = (() => {
    const auth = readAuthSession();
    return auth.user?.role === 'faculty' ? auth.user : null;
  })();

  // Refresh when subtopic changes
  useEffect(() => {
    const val = readValidation(unitId, sessionId);
    setExisting(val);
    if (val) {
      setStatus(val.status);
      setSuggestion(val.suggestion);
      setReviewerName(val.reviewerName);
      setReviewerTitle(val.reviewerTitle);
      setIsEditing(false);
    } else {
      const profile = readReviewerProfile();
      setStatus('perfect');
      setSuggestion('');
      setReviewerName(activeFaculty?.name || profile.name);
      setReviewerTitle(activeFaculty?.title || profile.title || 'MD / MS (Anatomy / Surgery)');
      setIsEditing(false);
    }
  }, [unitId, sessionId]);

  function showToast(msg: string) {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const isPerfect = status === 'perfect';

    const record: MedicalValidation = {
      unitId,
      unitTitle,
      sessionId,
      subtopicHeading: sessionHeading,
      status,
      isPerfect,
      suggestion: suggestion.trim(),
      reviewerName: reviewerName.trim() || 'Medical Reviewer',
      reviewerTitle: reviewerTitle.trim() || 'Faculty / Clinician',
      validatedAt: new Date().toISOString(),
    };

    const ok = saveValidation(record);
    if (ok) {
      setExisting(record);
      setIsEditing(false);
      onValidationChange?.(record);
      showToast(
        isPerfect
          ? '✅ Subtopic validated and marked as Perfect!'
          : '📝 Suggestions saved successfully!'
      );
    } else {
      showToast('❌ Error saving validation. Browser storage may be full.');
    }
  }

  function handleReset() {
    if (window.confirm('Reset the medical validation for this subtopic?')) {
      removeValidation(unitId, sessionId);
      setExisting(null);
      setIsEditing(false);
      setStatus('perfect');
      setSuggestion('');
      onValidationChange?.(null);
      showToast('Validation cleared for this subtopic.');
    }
  }

  // Render Submitted / Verified State
  if (existing && !isEditing) {
    const formattedDate = new Date(existing.validatedAt).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });

    const isPerfect = existing.isPerfect;

    return (
      <div
        className="medical-validation-box verified"
        style={{
          marginTop: '24px',
          padding: '20px',
          borderRadius: '12px',
          border: `2px solid ${isPerfect ? '#10b981' : '#f59e0b'}`,
          background: isPerfect
            ? 'linear-gradient(to bottom right, #f0fdf4, #ecfdf5)'
            : 'linear-gradient(to bottom right, #fffbeb, #fef3c7)',
          color: 'var(--ink)',
          boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span
              style={{
                fontSize: '22px',
                background: isPerfect ? '#d1fae5' : '#fef3c7',
                borderRadius: '50%',
                width: '38px',
                height: '38px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              {isPerfect ? '✅' : '📝'}
            </span>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <span
                  style={{
                    fontSize: '11px',
                    fontWeight: 800,
                    letterSpacing: '0.06em',
                    textTransform: 'uppercase',
                    color: isPerfect ? '#065f46' : '#92400e',
                    background: isPerfect ? '#a7f3d0' : '#fde68a',
                    padding: '2px 8px',
                    borderRadius: '6px',
                  }}
                >
                  Medical Sign-Off
                </span>
                <span
                  style={{
                    fontSize: '13px',
                    fontWeight: 700,
                    color: isPerfect ? '#047857' : '#b45309',
                  }}
                >
                  {isPerfect ? 'Marked as Perfect' : 'Review Submitted with Suggestions'}
                </span>
              </div>
              <h4 style={{ margin: '4px 0 2px', fontSize: '15px', color: 'var(--ink)' }}>
                {existing.subtopicHeading}
              </h4>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              className="learning-control"
              onClick={() => setIsEditing(true)}
              style={{
                fontSize: '12px',
                padding: '6px 12px',
                borderRadius: '6px',
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                cursor: 'pointer',
              }}
            >
              ✏️ Edit Validation
            </button>
            <button
              type="button"
              className="learning-control"
              onClick={handleReset}
              style={{
                fontSize: '12px',
                padding: '6px 10px',
                borderRadius: '6px',
                background: 'transparent',
                border: '1px solid var(--border)',
                color: 'var(--muted)',
                cursor: 'pointer',
              }}
            >
              Reset
            </button>
          </div>
        </div>

        {existing.suggestion && (
          <div
            style={{
              marginTop: '14px',
              padding: '12px 14px',
              borderRadius: '8px',
              background: 'var(--surface)',
              border: '1px solid rgba(0,0,0,0.06)',
            }}
          >
            <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--muted)', marginBottom: '4px' }}>
              💡 Doctor's Suggestions / Feedback:
            </div>
            <p style={{ margin: 0, fontSize: '14px', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
              "{existing.suggestion}"
            </p>
          </div>
        )}

        <div
          style={{
            marginTop: '12px',
            paddingTop: '8px',
            borderTop: '1px dashed rgba(0,0,0,0.1)',
            fontSize: '12px',
            color: 'var(--muted)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '8px',
          }}
        >
          <div>
            <strong>Verified by:</strong> {existing.reviewerName}
            {existing.reviewerTitle ? ` (${existing.reviewerTitle})` : ''}
          </div>
          <div>
            <strong>Date:</strong> {formattedDate}
          </div>
        </div>

        {toastMessage && (
          <div
            style={{
              marginTop: '10px',
              padding: '8px 12px',
              borderRadius: '6px',
              background: '#065f46',
              color: '#ffffff',
              fontSize: '12px',
              fontWeight: 600,
              textAlign: 'center',
            }}
          >
            {toastMessage}
          </div>
        )}
      </div>
    );
  }

  // Render Input / Validation Form
  return (
    <div
      className="medical-validation-box form-mode"
      style={{
        marginTop: '24px',
        padding: '22px',
        borderRadius: '12px',
        border: '1.5px solid var(--accent)',
        background: 'var(--surface)',
        boxShadow: '0 2px 10px rgba(0,0,0,0.03)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', flexWrap: 'wrap', marginBottom: '14px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '20px' }}>🩺</span>
          <div>
            <h3 style={{ margin: 0, fontSize: '16px', color: 'var(--ink)' }}>
              Medical Expert Validation & Sign-Off
            </h3>
            <p style={{ margin: '2px 0 0', fontSize: '12px', color: 'var(--muted)' }}>
              Subtopic: <strong>{sessionHeading}</strong>
            </p>
          </div>
        </div>
        <span
          style={{
            fontSize: '11px',
            background: 'var(--accent-soft)',
            color: 'var(--accent)',
            padding: '4px 10px',
            borderRadius: '12px',
            fontWeight: 700,
          }}
        >
          Peer Review
        </span>
      </div>

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* Validation Status Option */}
        <div>
          <label style={{ display: 'block', fontSize: '13px', fontWeight: 700, marginBottom: '8px', color: 'var(--ink)' }}>
            Is the information in this subtopic medically accurate?
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px' }}>
            <label
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '10px',
                padding: '12px 14px',
                borderRadius: '8px',
                border: status === 'perfect' ? '2px solid #10b981' : '1px solid var(--border)',
                background: status === 'perfect' ? '#ecfdf5' : 'var(--surface-soft)',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              <input
                type="radio"
                name={`validation-status-${sessionId}`}
                value="perfect"
                checked={status === 'perfect'}
                onChange={() => setStatus('perfect')}
                style={{ marginTop: '3px', accentColor: '#10b981' }}
              />
              <div>
                <div style={{ fontSize: '14px', fontWeight: 700, color: status === 'perfect' ? '#047857' : 'var(--ink)' }}>
                  ✅ Mark as Perfect
                </div>
                <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '2px' }}>
                  Factual, clear, clinically sound, and ready for students.
                </div>
              </div>
            </label>

            <label
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '10px',
                padding: '12px 14px',
                borderRadius: '8px',
                border: status === 'needs_changes' ? '2px solid #f59e0b' : '1px solid var(--border)',
                background: status === 'needs_changes' ? '#fffbeb' : 'var(--surface-soft)',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              <input
                type="radio"
                name={`validation-status-${sessionId}`}
                value="needs_changes"
                checked={status === 'needs_changes'}
                onChange={() => setStatus('needs_changes')}
                style={{ marginTop: '3px', accentColor: '#f59e0b' }}
              />
              <div>
                <div style={{ fontSize: '14px', fontWeight: 700, color: status === 'needs_changes' ? '#b45309' : 'var(--ink)' }}>
                  ✍️ Needs Suggestions / Fixes
                </div>
                <div style={{ fontSize: '12px', color: 'var(--muted)', marginTop: '2px' }}>
                  Requires anatomical nuances, corrections, or added pearls.
                </div>
              </div>
            </label>
          </div>
        </div>

        {/* Suggestion Box */}
        <div>
          <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px', fontWeight: 700, marginBottom: '6px', color: 'var(--ink)' }}>
            <span>
              {status === 'perfect' ? 'Doctor’s Suggestions / Additional Clinical Pearls (Optional):' : 'Doctor’s Corrections & Suggestions (Required):'}
            </span>
            <span style={{ fontSize: '11px', fontWeight: 400, color: 'var(--muted)' }}>
              {suggestion.length}/1000
            </span>
          </label>
          <textarea
            rows={3}
            maxLength={1000}
            value={suggestion}
            onChange={(e) => setSuggestion(e.target.value)}
            placeholder={
              status === 'perfect'
                ? "Optional: Add any extra clinical pearls, high-yield exam mnemonics, or surgical correlations you'd like to include..."
                : "Describe any inaccurate anatomical boundaries, missing vessels/nerves, or phrasing corrections needed for this subtopic..."
            }
            required={status === 'needs_changes'}
            style={{
              width: '100%',
              padding: '12px',
              borderRadius: '8px',
              border: '1px solid var(--border)',
              background: 'var(--surface-soft)',
              color: 'var(--ink)',
              fontSize: '13px',
              lineHeight: 1.5,
              fontFamily: 'inherit',
              resize: 'vertical',
            }}
          />
        </div>

        {/* Reviewer Details (Optional) */}
        {activeFaculty && (
          <div style={{ fontSize: '12px', color: '#047857', background: '#ecfdf5', padding: '6px 10px', borderRadius: '6px', border: '1px solid #a7f3d0', fontWeight: 600 }}>
            ✓ Auto-filled from signed-in Faculty account ({activeFaculty.name})
          </div>
        )}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--muted)', marginBottom: '4px' }}>
              Doctor's Name (Optional)
            </label>
            <input
              type="text"
              value={reviewerName}
              onChange={(e) => setReviewerName(e.target.value)}
              placeholder="e.g. Dr. Rajesh Sharma"
              style={{
                width: '100%',
                padding: '8px 10px',
                borderRadius: '6px',
                border: '1px solid var(--border)',
                background: 'var(--surface-soft)',
                color: 'var(--ink)',
                fontSize: '13px',
              }}
            />
          </div>
          <div>
            <label style={{ display: 'block', fontSize: '12px', fontWeight: 600, color: 'var(--muted)', marginBottom: '4px' }}>
              Designation / Degree (Optional)
            </label>
            <input
              type="text"
              value={reviewerTitle}
              onChange={(e) => setReviewerTitle(e.target.value)}
              placeholder="e.g. MS (General Surgery) / DNB Anatomy"
              style={{
                width: '100%',
                padding: '8px 10px',
                borderRadius: '6px',
                border: '1px solid var(--border)',
                background: 'var(--surface-soft)',
                color: 'var(--ink)',
                fontSize: '13px',
              }}
            />
          </div>
        </div>

        {/* Submit & Action Buttons */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginTop: '4px' }}>
          <div style={{ fontSize: '12px', color: 'var(--muted)' }}>
            💡 Validations are stored locally in the browser and can be exported as a report.
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            {isEditing && (
              <button
                type="button"
                className="learning-control"
                onClick={() => setIsEditing(false)}
                style={{
                  padding: '9px 14px',
                  borderRadius: '8px',
                  background: 'transparent',
                  border: '1px solid var(--border)',
                  fontSize: '13px',
                }}
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              className="primary-action"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 20px',
                borderRadius: '8px',
                background: status === 'perfect' ? '#059669' : '#d97706',
                borderColor: status === 'perfect' ? '#059669' : '#d97706',
                color: '#ffffff',
                fontWeight: 700,
                fontSize: '14px',
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(0,0,0,0.1)',
              }}
            >
              <span>{status === 'perfect' ? '✅' : '📤'}</span>
              <span>Check & Submit Validation</span>
            </button>
          </div>
        </div>

        {toastMessage && (
          <div
            style={{
              padding: '8px 12px',
              borderRadius: '6px',
              background: '#065f46',
              color: '#ffffff',
              fontSize: '13px',
              fontWeight: 600,
              textAlign: 'center',
            }}
          >
            {toastMessage}
          </div>
        )}
      </form>
    </div>
  );
};
