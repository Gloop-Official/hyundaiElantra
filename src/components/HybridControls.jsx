import React, { useState } from 'react';
import { APEX_WEAPONS } from '../data/collabRockstarGoogleData';

export function M3Icon({ name, className = '', style = {} }) {
  return (
    <span className={`material-symbols-rounded ${className}`} style={style} aria-hidden="true">
      {name}
    </span>
  );
}

export function GeminiSpark({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ flexShrink: 0 }}>
      <defs>
        <linearGradient id="gvGemSpark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#DA292A" />
          <stop offset="50%" stopColor="#4285F4" />
          <stop offset="100%" stopColor="#FFB800" />
        </linearGradient>
      </defs>
      <path
        d="M12 2 C12.8 8.2, 15.8 11.2, 22 12 C15.8 12.8, 12.8 15.8, 12 22 C11.2 15.8, 8.2 12.8, 2 12 C8.2 11.2, 11.2 8.2, 12 2 Z"
        fill="url(#gvGemSpark)"
      />
    </svg>
  );
}

export function ApexCrest({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ flexShrink: 0 }}>
      <path d="M12 2 L22 21 L16.8 21 L12 11.5 L7.2 21 L2 21 Z" fill="currentColor" />
    </svg>
  );
}

export function InteractionToggleRow({
  label,
  icon,
  checked,
  onChange,
  badge,
  aiTag = false,
  desc,
  onHoverDesc,
}) {
  return (
    <button
      type="button"
      className="gv-row"
      onClick={() => onChange(!checked)}
      onMouseEnter={() => onHoverDesc && desc && onHoverDesc(desc)}
    >
      <span className="gv-row-left">
        {icon && <M3Icon name={icon} className="gv-row-icon" />}
        <span className="gv-row-label">{label}</span>
        {aiTag && <span className="gv-ai-chip">✦ AI</span>}
        {badge && <span className="gv-row-badge">{badge}</span>}
      </span>
      <span className="gv-row-right">
        <span className={`gv-state-pill${checked ? ' on' : ''}`}>
          {checked ? 'ON' : 'OFF'}
        </span>
      </span>
    </button>
  );
}

export function InteractionCycleRow({
  label,
  icon,
  options,
  value,
  onChange,
  aiTag = false,
  desc,
  onHoverDesc,
}) {
  const idx = Math.max(
    0,
    options.findIndex((o) => o.value === value)
  );
  const current = options[idx] || options[0];

  const step = (dir, e) => {
    e.stopPropagation();
    const next = (idx + dir + options.length) % options.length;
    onChange(options[next].value);
  };

  return (
    <div
      className="gv-row"
      role="button"
      tabIndex={0}
      onClick={(e) => step(1, e)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') step(-1, e);
        if (e.key === 'ArrowRight' || e.key === 'Enter') step(1, e);
      }}
      onMouseEnter={() => onHoverDesc && desc && onHoverDesc(desc)}
    >
      <span className="gv-row-left">
        {icon && <M3Icon name={icon} className="gv-row-icon" />}
        <span className="gv-row-label">{label}</span>
        {aiTag && <span className="gv-ai-chip">✦ AI</span>}
      </span>
      <span className="gv-cycle-ctrl">
        <button
          type="button"
          className="gv-cycle-arrow"
          onClick={(e) => step(-1, e)}
          aria-label={`Previous ${label}`}
        >
          ‹
        </button>
        <span>{current.label}</span>
        <button
          type="button"
          className="gv-cycle-arrow"
          onClick={(e) => step(1, e)}
          aria-label={`Next ${label}`}
        >
          ›
        </button>
      </span>
    </div>
  );
}

export function InteractionStatSlider({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  onChange,
  desc,
  onHoverDesc,
}) {
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));

  return (
    <div
      className="gv-stat-row"
      onMouseEnter={() => onHoverDesc && desc && onHoverDesc(desc)}
    >
      <div className="gv-stat-head">
        <span>{label}</span>
        <span className="gv-stat-val">
          {value}
          {unit}
        </span>
      </div>
      <div className="gv-seg-wrap">
        {[0, 1, 2, 3, 4].map((segIdx) => {
          const segStart = segIdx * 20;
          const fill = Math.max(0, Math.min(100, ((pct - segStart) / 20) * 100));
          return (
            <div key={segIdx} className="gv-seg">
              <div className="gv-seg-fill" style={{ width: `${fill}%` }} />
            </div>
          );
        })}
        <input
          type="range"
          className="gv-seg-input"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label={label}
        />
      </div>
    </div>
  );
}

export function InteractionHotkeyRow({ label, icon, value, onChange, desc, onHoverDesc }) {
  const [listening, setListening] = useState(false);

  const handleKeyDown = (e) => {
    if (!listening) return;
    e.preventDefault();
    const k = e.key === ' ' ? 'Space' : e.key.length === 1 ? e.key.toUpperCase() : e.key;
    onChange(`Hold ${k}`);
    setListening(false);
  };

  return (
    <button
      type="button"
      className="gv-row"
      onClick={() => setListening((l) => !l)}
      onKeyDown={handleKeyDown}
      onBlur={() => setListening(false)}
      onMouseEnter={() => onHoverDesc && desc && onHoverDesc(desc)}
    >
      <span className="gv-row-left">
        {icon && <M3Icon name={icon} className="gv-row-icon" />}
        <span className="gv-row-label">{label}</span>
      </span>
      <span className="gv-row-right">
        <span className={`gv-state-pill${listening ? ' on' : ''}`}>
          {listening ? 'PRESS KEY...' : value}
        </span>
      </span>
    </button>
  );
}

/* ============================================================
   TOP APEX HUD: APEX GEMINI BRAND + EAC DETECTION + RANKED RP
   ============================================================ */
export function ApexTopHud({
  eacHeat,
  riskPct,
  rankedRp,
  kpCount,
  overlayVisible,
  commsOpen,
  wheelOpen,
  spotlightOpen,
  onToggleOverlay,
  onToggleComms,
  onToggleWheel,
  onToggleSpotlight,
}) {
  const riskClass = riskPct >= 70 ? 'crit' : riskPct >= 35 ? 'warn' : '';

  return (
    <header className="gv-top-hud">
      <div className="gv-top-left">
        <div className="gv-brand-pill" title="Google DeepMind × Rockstar UI Craft · Apex Legends">
          <ApexCrest size={15} />
          <span className="gv-brand-pill-name">APEX GEMINI</span>
          <span className="gv-brand-pill-tag">G × R★</span>
        </div>

        <div
          className={`gv-wanted-box${eacHeat >= 4 ? ' heat-high' : ''}`}
          title="Dynamic Easy Anti-Cheat / Hideouts Detection Risk"
        >
          <span className="gv-wanted-label">EAC HEAT</span>
          <div className="gv-stars-row" aria-label={`EAC heat level ${eacHeat} of 5`}>
            {[1, 2, 3, 4, 5].map((n) => (
              <span
                key={n}
                className={`gv-star${n <= eacHeat ? ' lit' : ''}${
                  eacHeat >= 4 && n <= eacHeat ? ' siren' : ''
                }`}
              >
                ▲
              </span>
            ))}
          </div>
          <span className={`gv-risk-badge ${riskClass}`}>AI RISK {riskPct}%</span>
        </div>

        <div className="gv-cash-pill" title="Live World's Edge Ranked Predator RP Counter">
          <span className="gv-cash-val">+{rankedRp} RP</span>
          <span className="gv-cash-tag">PRED #412 · {kpCount} KP</span>
        </div>
      </div>

      <div className="gv-top-right">
        <button
          type="button"
          className={`gv-hud-btn ai-btn${spotlightOpen ? ' active' : ''}`}
          onClick={onToggleSpotlight}
        >
          <GeminiSpark size={14} />
          <span>Gemini AI</span>
          <kbd>G</kbd>
        </button>

        <button
          type="button"
          className={`gv-hud-btn${wheelOpen ? ' active' : ''}`}
          onClick={onToggleWheel}
        >
          <M3Icon name="donut_large" style={{ fontSize: 15 }} />
          <span>Loadout</span>
          <kbd>TAB</kbd>
        </button>

        <button
          type="button"
          className={`gv-hud-btn${commsOpen ? ' active' : ''}`}
          onClick={onToggleComms}
        >
          <M3Icon name="watch" style={{ fontSize: 15 }} />
          <span>Macros</span>
          <kbd>P</kbd>
        </button>

        <button
          type="button"
          className={`gv-hud-btn${overlayVisible ? ' active' : ''}`}
          onClick={onToggleOverlay}
        >
          <M3Icon name={overlayVisible ? 'visibility_off' : 'visibility'} style={{ fontSize: 15 }} />
          <span>{overlayVisible ? 'Hide' : 'Menu'}</span>
          <kbd>INS</kbd>
        </button>
      </div>
    </header>
  );
}

/* ============================================================
   6-SLICE ROCKSTAR-ENGINEERED APEX LOADOUT & HOP-UP WHEEL
   ============================================================ */
export function WeaponWheelOverlay({ activeWeapon, onSelectWeapon, onAiOptimize, onClose }) {
  const [hovered, setHovered] = useState(activeWeapon);
  const current = APEX_WEAPONS.find((w) => w.id === hovered) || APEX_WEAPONS[0];
  const radius = 166;

  return (
    <div
      className="gv-wheel-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Apex Legends Loadout & Hop-Up Radial Wheel"
    >
      <div className="gv-wheel-container">
        {APEX_WEAPONS.map((w, idx) => {
          const angle = (idx / APEX_WEAPONS.length) * Math.PI * 2 - Math.PI / 2;
          const x = 50 + (Math.cos(angle) * radius) / 4.7;
          const y = 50 + (Math.sin(angle) * radius) / 4.7;
          const isSelected = w.id === activeWeapon;
          return (
            <button
              key={w.id}
              type="button"
              className={`gv-wheel-node${isSelected ? ' active' : ''}`}
              style={{ left: `${x}%`, top: `${y}%` }}
              onMouseEnter={() => setHovered(w.id)}
              onClick={() => {
                onSelectWeapon(w.id);
                onClose();
              }}
            >
              <M3Icon
                name={w.icon}
                style={{ fontSize: 22, color: isSelected ? '#0b0d12' : w.color }}
              />
              <span className="gv-wheel-node-name">{w.id}</span>
              <span className="gv-wheel-node-conf">✦ {w.aiConf}</span>
            </button>
          );
        })}

        <div className="gv-wheel-center">
          <div className="gv-wheel-wname">{current.id}</div>
          <div className="gv-wheel-ammo">
            {current.hopup.toUpperCase()} · {current.ammo.toUpperCase()}
          </div>
          <div className="gv-wheel-stats">
            {[
              ['DAMAGE', current.dmg],
              ['FIRE RT', current.rate],
              ['ACCUR.', current.acc],
              ['RANGE', current.range],
            ].map(([label, score]) => (
              <div key={label} className="gv-wheel-stat-line">
                <span>{label}</span>
                <div className="gv-wheel-bars">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <div
                      key={i}
                      className={`gv-wheel-bar${i <= score ? ' filled' : ''}`}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="gv-wheel-opt-btn"
            onClick={() => {
              onAiOptimize(current.id);
              onClose();
            }}
          >
            ✦ AI TUNE {current.id.toUpperCase()}
          </button>
        </div>
      </div>
    </div>
  );
}
