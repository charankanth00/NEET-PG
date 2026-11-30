import { useState } from 'react';
import type { SpotterStation } from './contentLibrary';

interface SpotterStationCardProps {
  station: SpotterStation;
  isSelected: boolean;
  onSelect: () => void;
}

export function SpotterStationCard({ station, isSelected, onSelect }: SpotterStationCardProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <article
      className="practice-card spotter-station-card"
      style={{
        border: isSelected ? '2px solid var(--accent)' : '1px solid var(--border)',
        borderRadius: '12px',
        padding: '20px',
        margin: '16px 0',
        background: isSelected ? 'var(--accent-soft)' : 'var(--surface)',
        transition: 'all 0.2s ease',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span
            style={{
              background: 'var(--accent)',
              color: 'white',
              fontSize: '11px',
              fontWeight: 800,
              padding: '4px 8px',
              borderRadius: '6px',
              letterSpacing: '0.5px',
            }}
          >
            OSPE STATION {station.stationNumber}
          </span>
          <span
            style={{
              background: '#dc2626',
              color: 'white',
              fontSize: '11px',
              fontWeight: 700,
              padding: '3px 8px',
              borderRadius: '14px',
            }}
          >
            📍 Pin {station.stationNumber}
          </span>
        </div>
        <button
          type="button"
          className="learning-control"
          style={{ fontSize: '12px', padding: '5px 10px' }}
          onClick={onSelect}
        >
          {isSelected ? '✓ Pin Focused on Diagram' : 'Focus on Diagram'}
        </button>
      </div>

      <div style={{ margin: '14px 0' }}>
        <p style={{ fontSize: '15px', fontWeight: 600, color: 'var(--ink)', margin: 0, lineHeight: 1.5 }}>
          {station.prompt}
        </p>
      </div>

      <div style={{ marginTop: '14px' }}>
        <button
          type="button"
          className="primary-action"
          style={{
            padding: '8px 14px',
            fontSize: '13px',
            borderRadius: '8px',
            cursor: 'pointer',
            marginBottom: '12px',
          }}
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? '▲ Hide Answer & Viva Points' : '▼ Reveal Identification & Viva Points'}
        </button>

        {isOpen && (
          <div
            style={{
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: '10px',
              padding: '16px',
              marginTop: '10px',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--muted)' }}>IDENTIFICATION:</span>
              <strong style={{ fontSize: '16px', color: '#047857' }}>{station.identification}</strong>
            </div>

            <div>
              <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--muted)', display: 'block', marginBottom: '4px' }}>
                KEY ANATOMICAL FEATURES:
              </span>
              <ul style={{ margin: '0 0 0 18px', padding: 0, fontSize: '13px', color: 'var(--ink)', lineHeight: 1.6 }}>
                {station.keyFeatures.map((feat, i) => (
                  <li key={i}>{feat}</li>
                ))}
              </ul>
            </div>

            <div style={{ background: 'var(--surface-soft)', padding: '12px', borderRadius: '8px' }}>
              <span style={{ fontSize: '12px', fontWeight: 700, color: 'var(--accent)', display: 'block', marginBottom: '4px' }}>
                RAPID VIVA QUESTION:
              </span>
              <p style={{ fontSize: '13px', fontWeight: 600, margin: '0 0 6px 0', color: 'var(--ink)' }}>
                {station.clinicalQuestion}
              </p>
              <p style={{ fontSize: '13px', margin: 0, color: 'var(--ink)', lineHeight: 1.5 }}>
                <strong>Answer:</strong> {station.clinicalAnswer}
              </p>
            </div>

            <div
              style={{
                borderLeft: '4px solid #f59e0b',
                background: '#fffbeb',
                color: '#92400e',
                padding: '10px 14px',
                borderRadius: '0 8px 8px 0',
                fontSize: '13px',
                lineHeight: 1.5,
              }}
            >
              <strong>💡 NEET-PG High-Yield Exam Pearl:</strong> {station.examPearl}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
