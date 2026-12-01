type CardProps = {
  title: string;
  description: string;
  onSignIn: () => void;
  onBack?: () => void;
};

export function GuestLockCard({ title, description, onSignIn, onBack }: CardProps) {
  return (
    <section className="guest-lock-card" role="region" aria-label={title}>
      <div className="guest-lock-icon" aria-hidden="true">🔒</div>
      <h2>{title}</h2>
      <p className="guest-lock-desc">{description}</p>
      <div className="guest-lock-actions">
        <button type="button" className="primary-action learning-control" onClick={onSignIn}>
          Sign In / Create Free Account
        </button>
        {onBack && (
          <button type="button" className="secondary-action learning-control" onClick={onBack}>
            ← Go Back
          </button>
        )}
      </div>
    </section>
  );
}

type ModalProps = {
  open: boolean;
  featureName: string;
  onSignIn: () => void;
  onClose: () => void;
};

export function GuestAuthModal({ open, featureName, onSignIn, onClose }: ModalProps) {
  if (!open) return null;
  return (
    <div className="guest-modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="guest-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="guest-modal-title"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="guest-lock-icon" aria-hidden="true">🔒</div>
        <h2 id="guest-modal-title">Sign in required to {featureName}</h2>
        <p className="guest-lock-desc">
          Guest Mode lets you preview Anatomy lesson text only. Please sign in or create a free Student or Faculty account to {featureName}.
        </p>
        <div className="guest-lock-actions">
          <button type="button" className="primary-action learning-control" onClick={onSignIn}>
            Sign In / Create Account
          </button>
          <button type="button" className="secondary-action learning-control" onClick={onClose}>
            Stay in Guest Mode
          </button>
        </div>
      </div>
    </div>
  );
}
