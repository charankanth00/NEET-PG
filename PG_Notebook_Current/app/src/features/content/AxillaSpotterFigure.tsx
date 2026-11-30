import { useState } from 'react';
import type { SpotterPin } from './contentLibrary';

interface AxillaSpotterFigureProps {
  pins: SpotterPin[];
  selectedPinId: string | null;
  onSelectPin: (pinId: string) => void;
}

export function AxillaSpotterFigure({ pins, selectedPinId, onSelectPin }: AxillaSpotterFigureProps) {
  const [hoveredPinId, setHoveredPinId] = useState<string | null>(null);

  return (
    <figure className="spotter-figure-container" style={{ margin: '18px 0', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '12px', padding: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
        <div>
          <h3 style={{ margin: 0, fontSize: '16px', color: 'var(--ink)' }}>Interactive Axilla Dissection & Spotter Stations</h3>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--muted)' }}>
            Click any pin marker (📍 Pin 1–4) or station below to inspect the anatomical structure and test your recall.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '6px' }}>
          {pins.map((pin) => {
            const isSelected = selectedPinId === pin.id;
            return (
              <button
                key={pin.id}
                type="button"
                className={`learning-control ${isSelected ? 'selected' : ''}`}
                style={{
                  fontSize: '12px',
                  fontWeight: isSelected ? 700 : 500,
                  background: isSelected ? 'var(--accent)' : 'var(--surface-soft)',
                  color: isSelected ? 'white' : 'var(--ink)',
                  borderColor: isSelected ? 'var(--accent)' : 'var(--border)',
                  cursor: 'pointer',
                  padding: '6px 10px',
                  borderRadius: '6px',
                }}
                onClick={() => onSelectPin(pin.id)}
              >
                📍 {pin.label}
              </button>
            );
          })}
        </div>
      </div>

      <div style={{ position: 'relative', width: '100%', maxWidth: '720px', margin: '0 auto', background: '#0f1c29', borderRadius: '10px', overflow: 'hidden' }}>
        <svg
          viewBox="0 0 600 420"
          role="img"
          aria-label="Schematic prosection of right axilla with anatomical walls, neurovascular bundle, and spotter pins"
          style={{ width: '100%', height: 'auto', display: 'block' }}
        >
          <defs>
            <linearGradient id="arteryGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ef4444" />
              <stop offset="100%" stopColor="#b91c1c" />
            </linearGradient>
            <linearGradient id="veinGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#3b82f6" />
              <stop offset="100%" stopColor="#1d4ed8" />
            </linearGradient>
            <linearGradient id="nerveGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#facc15" />
              <stop offset="100%" stopColor="#ca8a04" />
            </linearGradient>
            <linearGradient id="muscleGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#78350f" />
              <stop offset="100%" stopColor="#9a3412" />
            </linearGradient>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="glow" />
              <feComposite in="SourceGraphic" in2="glow" operator="over" />
            </filter>
          </defs>

          {/* Background grid / contour */}
          <rect width="600" height="420" fill="#0d1926" />

          {/* Medial wall ribs 1-4 and serratus anterior digitations */}
          <g id="medial-wall" opacity="0.85">
            <text x="35" y="45" fill="#94a3b8" fontSize="12" fontWeight="700">MEDIAL WALL (Chest cage)</text>
            {/* Ribs 1, 2, 3, 4 */}
            <path d="M 20 80 Q 90 95 150 110" stroke="#475569" strokeWidth="14" fill="none" strokeLinecap="round" />
            <text x="25" y="84" fill="#cbd5e1" fontSize="10">Rib 1</text>
            <path d="M 20 150 Q 90 165 160 180" stroke="#475569" strokeWidth="16" fill="none" strokeLinecap="round" />
            <text x="25" y="154" fill="#cbd5e1" fontSize="10">Rib 2</text>
            <path d="M 20 230 Q 90 245 170 260" stroke="#475569" strokeWidth="16" fill="none" strokeLinecap="round" />
            <text x="25" y="234" fill="#cbd5e1" fontSize="10">Rib 3</text>
            <path d="M 20 310 Q 90 325 180 340" stroke="#475569" strokeWidth="16" fill="none" strokeLinecap="round" />
            <text x="25" y="314" fill="#cbd5e1" fontSize="10">Rib 4</text>

            {/* Serratus anterior muscle digitations covering ribs */}
            <path d="M 90 85 Q 160 100 180 130 L 140 180 Q 80 160 90 85 Z" fill="#9a3412" opacity="0.65" />
            <path d="M 90 155 Q 170 170 190 200 L 150 250 Q 80 230 90 155 Z" fill="#9a3412" opacity="0.65" />
            <path d="M 90 235 Q 180 250 200 280 L 160 330 Q 80 310 90 235 Z" fill="#9a3412" opacity="0.65" />
            <text x="120" y="360" fill="#f97316" fontSize="11" fontStyle="italic">Serratus anterior digitations</text>
          </g>

          {/* Clavicle & Apex (Cervicoaxillary Canal) */}
          <g id="apex-cervicoaxillary">
            <path d="M 80 40 Q 220 25 380 45" stroke="#cbd5e1" strokeWidth="18" fill="none" strokeLinecap="round" opacity="0.9" />
            <text x="210" y="32" fill="#e2e8f0" fontSize="12" fontWeight="700">Clavicle (Anterior apex)</text>
          </g>

          {/* Lateral Wall & Humerus (Intertubercular sulcus) */}
          <g id="lateral-wall">
            <path d="M 520 70 L 520 380" stroke="#475569" strokeWidth="32" fill="none" strokeLinecap="round" opacity="0.8" />
            <text x="475" y="60" fill="#94a3b8" fontSize="11" fontWeight="700">LATERAL WALL (Humerus)</text>
            {/* Coracobrachialis & Biceps short head */}
            <path d="M 470 120 L 490 350" stroke="#b45309" strokeWidth="12" fill="none" strokeLinecap="round" opacity="0.7" />
            <text x="495" y="270" fill="#fde68a" fontSize="10" transform="rotate(82 495 270)">Coracobrachialis & Biceps</text>
          </g>

          {/* Posterior Wall: Subscapularis, Teres major & Latissimus dorsi */}
          <g id="posterior-wall">
            {/* Subscapularis */}
            <path d="M 280 80 Q 420 90 490 110 L 460 170 Q 320 150 280 80 Z" fill="#78350f" opacity="0.5" />
            <text x="320" y="115" fill="#fcd34d" fontSize="10">Subscapularis</text>
            {/* Teres Major */}
            <path d="M 320 220 Q 420 235 480 250 L 460 280 Q 340 260 320 220 Z" fill="#78350f" opacity="0.6" />
            <text x="340" y="248" fill="#fcd34d" fontSize="10">Teres major</text>
            {/* Latissimus dorsi curling around Teres major */}
            <path d="M 280 270 Q 400 290 480 260 L 460 330 Q 320 320 280 270 Z" fill="#9a3412" opacity="0.85" stroke="#f97316" strokeWidth="1.5" />
            <text x="310" y="305" fill="#fdba74" fontSize="11" fontWeight="700">Latissimus dorsi tendon (Fold)</text>
          </g>

          {/* Neurovascular Bundle: Axillary Artery, Vein & Plexus */}
          <g id="neurovascular-contents">
            {/* Axillary Sheath outline */}
            <path d="M 220 50 Q 280 120 450 170 L 430 210 Q 260 160 200 65 Z" fill="#0284c7" opacity="0.15" stroke="#38bdf8" strokeWidth="1" strokeDasharray="4 3" />
            <text x="215" y="70" fill="#38bdf8" fontSize="10" fontStyle="italic">Axillary sheath</text>

            {/* Axillary Vein (anteromedial to artery) */}
            <path d="M 220 60 Q 300 135 470 190" stroke="url(#veinGrad)" strokeWidth="18" fill="none" strokeLinecap="round" />
            <text x="330" y="180" fill="#bfdbfe" fontSize="11" fontWeight="600">Axillary vein</text>

            {/* Axillary Artery */}
            <path d="M 240 50 Q 310 120 460 165" stroke="url(#arteryGrad)" strokeWidth="16" fill="none" strokeLinecap="round" />
            <text x="250" y="105" fill="#fca5a5" fontSize="11" fontWeight="700">Axillary artery</text>

            {/* Brachial Plexus Cords (Lateral, Posterior, Medial surrounding artery) */}
            {/* Lateral cord */}
            <path d="M 255 42 Q 315 105 450 150" stroke="url(#nerveGrad)" strokeWidth="6" fill="none" />
            {/* Medial cord */}
            <path d="M 235 62 Q 310 132 460 178" stroke="url(#nerveGrad)" strokeWidth="6" fill="none" />
            {/* Posterior cord */}
            <path d="M 245 48 Q 305 115 440 160" stroke="#eab308" strokeWidth="6" fill="none" strokeDasharray="5 3" opacity="0.8" />
            <text x="375" y="135" fill="#fef08a" fontSize="10">Plexus cords</text>
          </g>

          {/* Anterior Wall: Pectoralis Minor crossing 2nd part of artery */}
          <g id="pectoralis-minor" opacity="0.88">
            <path d="M 170 170 L 440 90 L 420 70 L 150 150 Z" fill="#b45309" stroke="#fbbf24" strokeWidth="1.5" />
            <path d="M 180 240 L 440 90 L 430 75 L 165 220 Z" fill="#b45309" stroke="#fbbf24" strokeWidth="1.5" opacity="0.75" />
            <text x="260" y="85" fill="#fef08a" fontSize="11" fontWeight="700">Pectoralis minor</text>
            <text x="435" y="65" fill="#cbd5e1" fontSize="10">Coracoid insertion</text>
          </g>

          {/* Long Thoracic Nerve of Bell descending along medial wall */}
          <g id="long-thoracic-nerve">
            <path d="M 175 60 Q 185 180 190 350" stroke="#facc15" strokeWidth="4" fill="none" filter="url(#glow)" />
            <text x="110" y="210" fill="#fef08a" fontSize="11" fontWeight="700">Long thoracic nerve</text>
            <text x="125" y="224" fill="#fef08a" fontSize="9">(superficial on serratus)</text>
          </g>

          {/* Interactive Spotter Pins (📍 Pin 1 to 4) */}
          {pins.map((pin) => {
            // Map percentage coordinates (0-100) to SVG viewbox (600x420)
            const cx = (pin.x / 100) * 600;
            const cy = (pin.y / 100) * 420;
            const isSelected = selectedPinId === pin.id;
            const isHovered = hoveredPinId === pin.id;

            return (
              <g
                key={pin.id}
                id={`pin-marker-${pin.id}`}
                style={{ cursor: 'pointer', transition: 'transform 0.2s' }}
                onClick={() => onSelectPin(pin.id)}
                onMouseEnter={() => setHoveredPinId(pin.id)}
                onMouseLeave={() => setHoveredPinId(null)}
              >
                {/* Pulsing ring when selected */}
                {isSelected && (
                  <circle cx={cx} cy={cy} r="22" fill="none" stroke="#38bdf8" strokeWidth="2.5" opacity="0.8">
                    <animate attributeName="r" values="16;26;16" dur="2s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.9;0.2;0.9" dur="2s" repeatCount="indefinite" />
                  </circle>
                )}

                {/* Needle pointer line */}
                <line x1={cx} y1={cy} x2={cx + 12} y2={cy - 24} stroke={isSelected ? '#38bdf8' : '#ffffff'} strokeWidth="3" strokeLinecap="round" />

                {/* Flagged pin head */}
                <circle
                  cx={cx + 12}
                  cy={cy - 24}
                  r={isSelected || isHovered ? "14" : "12"}
                  fill={isSelected ? '#0284c7' : isHovered ? '#0ea5e9' : '#dc2626'}
                  stroke="#ffffff"
                  strokeWidth="2.5"
                  filter="url(#glow)"
                />

                {/* Pin label text */}
                <text
                  x={cx + 12}
                  y={cy - 20}
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="10"
                  fontWeight="800"
                  fontFamily="sans-serif"
                >
                  {pin.label.replace('Pin ', 'P')}
                </text>

                {/* Hover / Selected Tooltip target tag */}
                {(isSelected || isHovered) && (
                  <g>
                    <rect
                      x={cx - 60}
                      y={cy - 52}
                      width="140"
                      height="22"
                      rx="5"
                      fill="#0f172a"
                      stroke="#38bdf8"
                      strokeWidth="1.5"
                      opacity="0.95"
                    />
                    <text
                      x={cx + 10}
                      y={cy - 37}
                      textAnchor="middle"
                      fill="#e2e8f0"
                      fontSize="10"
                      fontWeight="600"
                    >
                      {pin.targetName.length > 20 ? pin.targetName.slice(0, 19) + '…' : pin.targetName}
                    </text>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <figcaption style={{ fontSize: '11px', color: 'var(--muted)', marginTop: '8px', textAlign: 'center' }}>
        Figure AX-OSPE-01 · Practical dissection schematic of right axilla showing cervicoaxillary apex, muscular boundaries, neurovascular sheath, and surgical nerve vulnerabilities.
      </figcaption>
    </figure>
  );
}
