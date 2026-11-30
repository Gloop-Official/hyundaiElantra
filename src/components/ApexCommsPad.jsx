import React, { useEffect, useState } from 'react';
import { LEGEND_COMMS_MACROS } from '../data/collabRockstarGoogleData';
import { M3Icon } from './HybridControls';

export default function ApexCommsPad({ eacHeat, rankedRp, onTriggerMacro, onClose }) {
  const [executing, setExecuting] = useState(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!executing) return;
    setDone(false);
    const t1 = setTimeout(() => {
      setDone(true);
      onTriggerMacro(executing.id);
    }, 550);
    const t2 = setTimeout(() => {
      setExecuting(null);
      setDone(false);
    }, 2800);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [executing, onTriggerMacro]);

  return (
    <aside className="gv-phone-shell" aria-label="Apex Tactical Comms Wrist-Link">
      <div className="gv-phone-visor">
        <div className="gv-phone-cam" />
      </div>

      <div className="gv-phone-status">
        <span>APEX WRIST-LINK · S23</span>
        <span>
          HEAT {eacHeat}/5 · +{rankedRp} RP
        </span>
      </div>

      <div className="gv-phone-header">
        <div className="gv-phone-title">LEGEND AI MACROS</div>
        <button
          type="button"
          className="gv-phone-close"
          onClick={onClose}
          aria-label="Close Legend Comms"
        >
          <M3Icon name="close" style={{ fontSize: 15 }} />
        </button>
      </div>

      <div className="gv-phone-body">
        {executing ? (
          <div className="gv-phone-call">
            <div className="gv-phone-ring" style={{ background: executing.color }}>
              <M3Icon name={executing.icon} style={{ fontSize: 28 }} />
            </div>
            <div style={{ fontWeight: 700, fontSize: 14 }}>{executing.name}</div>
            <div
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 10,
                color: done ? '#4ade80' : '#ffb800',
              }}
            >
              {done ? '✦ SYNCED TO APEX HUD' : 'SYNCING NEURAL MACRO...'}
            </div>
            {done && <div className="gv-phone-quote">{executing.statusLine}</div>}
          </div>
        ) : (
          LEGEND_COMMS_MACROS.map((m) => (
            <button
              key={m.id}
              type="button"
              className="gv-contact-btn"
              onClick={() => setExecuting(m)}
            >
              <span className="gv-contact-avatar" style={{ background: m.color }}>
                <M3Icon name={m.icon} style={{ fontSize: 16 }} />
              </span>
              <span style={{ minWidth: 0 }}>
                <div className="gv-contact-name">{m.name}</div>
                <div className="gv-contact-role">{m.role}</div>
              </span>
              <span className="gv-contact-cost">{m.tag}</span>
            </button>
          ))
        )}
      </div>
    </aside>
  );
}
