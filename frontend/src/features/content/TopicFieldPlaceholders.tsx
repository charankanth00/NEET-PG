interface PlaceholderProps {
  unitId: string;
  unitTitle: string;
}

export function SpottersPlaceholderPanel({ unitId, unitTitle }: PlaceholderProps) {
  return (
    <section className="topic-field-placeholder" aria-label={`Visual Spotters template for ${unitTitle}`}>
      <div className="placeholder-header">
        <div>
          <div className="eyebrow">OSPE &amp; VISUAL SPOTTERS · FIELD READY</div>
          <h2>Visual Spotters (OSPE) — {unitTitle}</h2>
          <p className="muted" style={{ margin: '4px 0 0' }}>
            Structured spotter fields are added for <code>{unitId}</code>. Specimen pins, labeled images/animations, and exam tips will be populated here.
          </p>
        </div>
        <span className="placeholder-status-badge">Pending Details</span>
      </div>

      <div className="placeholder-spotter-workspace">
        <aside className="placeholder-station-list" aria-label="Spotter stations template">
          <div className="placeholder-station-card active">
            <span className="station-eyebrow">STATION 01 · TEMPLATE</span>
            <strong>Specimen / Prosection Spotter</strong>
            <span className="muted" style={{ fontSize: '0.84rem' }}>0 pins authored yet</span>
          </div>
          <div className="placeholder-station-card">
            <span className="station-eyebrow">STATION 02 · TEMPLATE</span>
            <strong>Surface Marking / Radiograph</strong>
            <span className="muted" style={{ fontSize: '0.84rem' }}>0 pins authored yet</span>
          </div>
        </aside>

        <div className="placeholder-stage-card">
          <div className="placeholder-stage-head">
            <div>
              <span className="station-eyebrow">FIELD SCHEMA · <code>spotterSet</code></span>
              <h3 style={{ margin: '4px 0 0' }}>Interactive Atlas Plate / Animation Slot</h3>
            </div>
            <span className="badge-soft">Awaiting Media &amp; Pins</span>
          </div>

          <div className="placeholder-dropzone">
            <strong>Spotter Image / Diagram / Animation Plate</strong>
            <p className="muted">
              Supports labeled SVG/PNG plates or interactive animations with clickable coordinate pins (<code>x</code>, <code>y</code>).
            </p>
          </div>

          <div className="field-schema-grid">
            <div className="field-schema-item">
              <span className="schema-label">Pin Label &amp; Coordinates</span>
              <code>id, label, x, y, structure</code>
              <p className="muted">Clickable marker over the specimen or cross-section.</p>
            </div>
            <div className="field-schema-item">
              <span className="schema-label">OSPE Prompt</span>
              <code>prompt</code>
              <p className="muted">Direct spotter identification or applied relation question.</p>
            </div>
            <div className="field-schema-item">
              <span className="schema-label">Revealable Answer</span>
              <code>answer</code>
              <p className="muted">High-yield structure, attachments, nerve supply, or clinical relation.</p>
            </div>
            <div className="field-schema-item">
              <span className="schema-label">Examiner Tip</span>
              <code>examTip</code>
              <p className="muted">Viva-voce clue or common confusion avoided in exams.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function BedsideScenariosPlaceholderPanel({ unitId, unitTitle }: PlaceholderProps) {
  return (
    <section className="topic-field-placeholder" aria-label={`Bedside Scenarios template for ${unitTitle}`}>
      <div className="placeholder-header">
        <div>
          <div className="eyebrow">LIVING &amp; CLINICAL ANATOMY · FIELD READY</div>
          <h2>Bedside Clinical Scenarios — {unitTitle}</h2>
          <p className="muted" style={{ margin: '4px 0 0' }}>
            Structured bedside scenario fields are added for <code>{unitId}</code>. Clinical vignettes, examination signs, and anatomical mechanisms will be populated here.
          </p>
        </div>
        <span className="placeholder-status-badge">Pending Details</span>
      </div>

      <article className="placeholder-bedside-card">
        <div className="placeholder-bedside-head">
          <div className="eyebrow">CASE 01 TEMPLATE · <code>bedsideScenarios[]</code></div>
          <h3 style={{ margin: '6px 0 4px' }}>Clinical Case Title (e.g., Nerve Injury / Surface Sign / Surgical Exposure)</h3>
        </div>

        <div className="field-schema-grid">
          <div className="field-schema-item">
            <span className="schema-label">Clinical Vignette</span>
            <code>vignette</code>
            <p className="muted">Patient presentation, trauma/surgical context, and age/history.</p>
          </div>
          <div className="field-schema-item">
            <span className="schema-label">Presenting Symptoms</span>
            <code>presentingSigns[]</code>
            <p className="muted">Key neurological, vascular, or functional deficits.</p>
          </div>
          <div className="field-schema-item">
            <span className="schema-label">Bedside Examination Findings</span>
            <code>examinationFindings[]</code>
            <p className="muted">Inspect, palpate, special test maneuver, or imaging sign.</p>
          </div>
          <div className="field-schema-item">
            <span className="schema-label">Bedside Question</span>
            <code>question</code>
            <p className="muted">Target lesion level, structure compressed, or anatomical basis.</p>
          </div>
          <div className="field-schema-item">
            <span className="schema-label">Revealable Anatomical Mechanism</span>
            <code>answer</code>
            <p className="muted">Step-by-step anatomical correlation explaining the bedside signs.</p>
          </div>
          <div className="field-schema-item">
            <span className="schema-label">Clinical / Surgical Pitfall</span>
            <code>clinicalPitfall</code>
            <p className="muted">High-yield NEET-PG trap, spared muscle/sensation, or safe zone.</p>
          </div>
        </div>
      </article>
    </section>
  );
}
