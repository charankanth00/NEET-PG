type Props = {
  onBack: () => void;
  label?: string;
};

/** Consistent back navigation button for sub-pages inside the main workspace. */
export function BackButton({ onBack, label = '← Back' }: Props) {
  return (
    <div className="page-back-bar no-print">
      <button type="button" className="back-nav-button" onClick={onBack}>
        {label}
      </button>
    </div>
  );
}
