import React, { useState } from 'react';
import { AI_QUICK_PROMPTS } from '../data/collabRockstarGoogleData';
import { GeminiSpark, M3Icon } from './HybridControls';

export function GeminiConsoleBlock({ lastAiLog, onRunCommand }) {
  const [input, setInput] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    onRunCommand(input.trim());
    setInput('');
  };

  return (
    <div className="gv-ai-console">
      <form className="gv-ai-input-row" onSubmit={handleSubmit}>
        <GeminiSpark size={15} />
        <input
          type="text"
          className="gv-ai-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder='Ask Gemini: "0.4 roller legit", "Kraber drop", "counter Horizon"...'
          aria-label="Gemini Apex AI command prompt"
        />
        <button type="submit" className="gv-ai-send">
          <span>RUN</span>
          <M3Icon name="arrow_forward" style={{ fontSize: 13 }} />
        </button>
      </form>

      <div className="gv-ai-chips">
        {AI_QUICK_PROMPTS.map((chip) => (
          <button
            key={chip.id}
            type="button"
            className="gv-ai-quick-btn"
            onClick={() => onRunCommand(chip.prompt)}
          >
            <M3Icon name={chip.icon} style={{ fontSize: 12 }} />
            <span>{chip.label}</span>
          </button>
        ))}
      </div>

      {lastAiLog && (
        <div className="gv-ai-response">
          <div className="gv-ai-thoughts">
            {lastAiLog.thoughts.map((line, i) => (
              <div key={i} className="gv-ai-thought-line">
                <span>✦</span>
                <span>{line}</span>
              </div>
            ))}
          </div>
          <div className="gv-ai-reply-text">{lastAiLog.reply}</div>
        </div>
      )}
    </div>
  );
}

export function GeminiSpotlightModal({ lastAiLog, onRunCommand, onClose }) {
  return (
    <div
      className="gv-spotlight-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Gemini × Apex Tactical AI Spotlight"
    >
      <div className="gv-spotlight-card">
        <div className="gv-google-bar" />
        <div className="gv-spotlight-head">
          <div className="gv-spotlight-title">
            <GeminiSpark size={20} />
            <span>GEMINI × APEX NEURAL CO-PILOT</span>
          </div>
          <button type="button" className="gv-phone-close" onClick={onClose} aria-label="Close">
            <M3Icon name="close" style={{ fontSize: 15 }} />
          </button>
        </div>

        <GeminiConsoleBlock
          lastAiLog={lastAiLog}
          onRunCommand={(cmd) => {
            onRunCommand(cmd);
          }}
        />
      </div>
    </div>
  );
}
