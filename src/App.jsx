import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CLOUD_CFG_PROFILES,
  HYBRID_THEMES,
  INITIAL_SETTINGS,
  parseGeminiCommand,
} from './data/collabRockstarGoogleData';
import ApexViewport from './components/ApexViewport';
import {
  ApexCrest,
  ApexTopHud,
  GeminiSpark,
  WeaponWheelOverlay,
} from './components/HybridControls';
import { HybridInteractionPanels } from './components/HybridInteractionPanels';
import { GeminiSpotlightModal } from './components/GeminiCommandBar';
import ApexCommsPad from './components/ApexCommsPad';

const CATEGORIES = [
  { id: 'ai', label: '✦ AI', title: 'GEMINI APEX NEURAL SUITE', isAi: true },
  { id: 'aimbot', label: 'AIMBOT', title: 'APEX BALLISTICS & RECOIL AI' },
  { id: 'esp', label: 'APEX ESP', title: 'GOOGLE LENS × WALL VISION' },
  { id: 'movement', label: 'MOVEMENT', title: 'SOURCE-ENGINE MOVEMENT TECH' },
  { id: 'configs', label: 'CONFIGS', title: 'ALGS STEALTH & DRIVE .CFG' },
];

const MENU_WIDTH = 394;

export default function App() {
  const [settings, setSettings] = useState(INITIAL_SETTINGS);
  const [activeCat, setActiveCat] = useState('ai');
  const [overlayVisible, setOverlayVisible] = useState(true);
  const [commsOpen, setCommsOpen] = useState(false);
  const [wheelOpen, setWheelOpen] = useState(false);
  const [spotlightOpen, setSpotlightOpen] = useState(false);

  const [configs, setConfigs] = useState(CLOUD_CFG_PROFILES);
  const [activeConfigId, setActiveConfigId] = useState('cfg-pred-beam');
  const [rankedRp, setRankedRp] = useState(284);
  const [kpCount, setKpCount] = useState(7);
  const [liveTelemetry, setLiveTelemetry] = useState({ lockedName: null, lockedDist: 0 });
  const [hoverDesc, setHoverDesc] = useState(
    'Ask Gemini in plain English to tune Apex aimbot, recoil, ESP, or movement live. Press G for Gemini AI, TAB for Loadout Wheel, or P for Legend Macros.'
  );

  const [lastAiLog, setLastAiLog] = useState({
    thoughts: [
      'Gemini 2.5 Flash × Apex Legends S23 Telemetry online (Fragment East)',
      'Auto-Bone Evo Lock + Neural Strafe Splines + Mirage Filter active',
    ],
    reply:
      'Ready for World\'s Edge. Pick a quick Apex preset above or type commands like "0.4 roller legit", "Kraber drop", "counter Horizon", or "superglide".',
  });

  // Draggable Right-Docked Interaction Menu
  const [pos, setPos] = useState(() => ({
    x: Math.max(12, window.innerWidth - Math.min(MENU_WIDTH, window.innerWidth - 24) - 16),
    y: 58,
  }));
  const [dragging, setDragging] = useState(false);
  const dragOffsetRef = useRef({ dx: 0, dy: 0 });

  const [banner, setBanner] = useState(null);
  const bannerTimerRef = useRef(null);

  const showBanner = useCallback((title, sub = '') => {
    if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current);
    setBanner({ title, sub });
    bannerTimerRef.current = setTimeout(() => setBanner(null), 3200);
  }, []);

  const updateSetting = useCallback(
    (key, value, bannerTitle = null, bannerSub = '') => {
      setSettings((prev) => ({ ...prev, [key]: value }));
      if (bannerTitle) showBanner(bannerTitle, bannerSub);
    },
    [showBanner]
  );

  const applyBatch = useCallback(
    (patch, bannerTitle = null, bannerSub = '') => {
      setSettings((prev) => ({ ...prev, ...patch }));
      if (bannerTitle) showBanner(bannerTitle, bannerSub);
    },
    [showBanner]
  );

  // Dynamic 0–5 EAC / Hideouts Heat + 0–99% Gemini Behavioral Risk Score
  const { eacHeat, riskPct } = useMemo(() => {
    if (!settings.aimEnabled) return { eacHeat: 0, riskPct: 4 };
    let score = 18;
    if (settings.fovDegrees >= 16) score += 14;
    if (settings.fovDegrees >= 24) score += 18;
    if (settings.smoothing <= 25) score += 16;
    if (settings.predLockMarks) score += 8;
    if (settings.autoTriggerbot) score += 20;
    if (settings.silentRedirect) score += 32;
    if (settings.aiHumanizer) score -= 18;
    if (settings.streamProofMask) score -= 26;
    const clamped = Math.max(3, Math.min(99, score));
    const heat =
      clamped >= 82 ? 5 : clamped >= 62 ? 4 : clamped >= 42 ? 3 : clamped >= 24 ? 2 : clamped >= 12 ? 1 : 0;
    return { eacHeat: heat, riskPct: clamped };
  }, [
    settings.aimEnabled,
    settings.fovDegrees,
    settings.smoothing,
    settings.predLockMarks,
    settings.autoTriggerbot,
    settings.silentRedirect,
    settings.aiHumanizer,
    settings.streamProofMask,
  ]);

  // Execute live natural-language Gemini Apex AI command
  const handleRunGeminiCommand = useCallback(
    (promptText) => {
      const result = parseGeminiCommand(promptText, settings);
      setLastAiLog({ thoughts: result.thoughts, reply: result.reply });
      if (result.patch && Object.keys(result.patch).length > 0) {
        setSettings((prev) => ({ ...prev, ...result.patch }));
      }
      if (result.rpDelta) {
        setRankedRp((r) => Math.max(0, r + result.rpDelta));
      }
      if (result.bannerTitle) {
        showBanner(result.bannerTitle, result.bannerSub);
      }
    },
    [settings, showBanner]
  );

  // Keep right-docked on resize
  useEffect(() => {
    const onResize = () => {
      const w = Math.min(MENU_WIDTH, window.innerWidth - 24);
      setPos((p) => ({
        x: Math.max(12, Math.min(p.x, window.innerWidth - w - 12)),
        y: Math.max(54, Math.min(p.y, window.innerHeight - 240)),
      }));
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Dragging handlers
  useEffect(() => {
    if (!dragging) return;
    const onMove = (e) => {
      setPos({
        x: Math.max(8, Math.min(e.clientX - dragOffsetRef.current.dx, window.innerWidth - 220)),
        y: Math.max(54, Math.min(e.clientY - dragOffsetRef.current.dy, window.innerHeight - 160)),
      });
    };
    const onUp = () => setDragging(false);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
  }, [dragging]);

  // Global Hotkeys: Insert (Menu), Tab (Loadout Wheel), P (Legend Macros), G (Gemini Spotlight), Esc (Close)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (document.activeElement?.tagName === 'INPUT') {
        if (e.key === 'Escape') {
          document.activeElement.blur();
          setSpotlightOpen(false);
        }
        return;
      }
      if (e.key === 'Insert') {
        e.preventDefault();
        setOverlayVisible((v) => !v);
      } else if (e.key === 'Tab') {
        e.preventDefault();
        setWheelOpen((v) => !v);
      } else if (e.key.toLowerCase() === 'p') {
        e.preventDefault();
        setCommsOpen((v) => !v);
      } else if (e.key.toLowerCase() === 'g') {
        e.preventDefault();
        setSpotlightOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setWheelOpen(false);
        setCommsOpen(false);
        setSpotlightOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const theme = HYBRID_THEMES[settings.hybridTheme] || HYBRID_THEMES.apexPredator;

  const stageStyle = useMemo(
    () => ({
      '--rs-accent': theme.accent,
      '--rs-accent2': theme.accent2,
      '--rs-gemini': theme.gemini,
      '--rs-gold': theme.gold,
      '--rs-banner-from': theme.bannerFrom,
      '--rs-banner-mid': theme.bannerMid,
      '--rs-banner-to': theme.bannerTo,
    }),
    [theme]
  );

  const handleResetStealth = useCallback(() => {
    applyBatch(
      {
        aimTier: 'roller04',
        fovDegrees: 11,
        smoothing: 70,
        silentRedirect: false,
        autoTriggerbot: false,
        predLockMarks: false,
        thermalScopeTint: false,
        aiHumanizer: true,
        streamProofMask: true,
        spectatorWatchdog: true,
      },
      'ALGS SAFE RESET',
      '0.4 Roller Humanizer + OBS Stream Mask · EAC Heat Cleared'
    );
  }, [applyBatch]);

  const handleTriggerMacro = useCallback(
    (macroId) => {
      if (macroId === 'gemini_tune') {
        handleRunGeminiCommand(`tune ${settings.weaponProfile}`);
      } else if (macroId === 'crypto_drone') {
        applyBatch(
          {
            espEnabled: true,
            espEvoBars: true,
            espAbilityCD: true,
            espWeaponsThroughWalls: true,
            espThirdPartyArrows: true,
            aiThreatScore: true,
            aiSmokeVision: true,
          },
          'CRYPTO EMP WALL SCAN',
          'All Enemy Evo Bars, Ults & 3rd Parties Revealed'
        );
      } else if (macroId === 'loba_market') {
        applyBatch(
          {
            weaponProfile: 'Kraber .50-Cal',
            aimDropArc: true,
            espDeathboxSwap: true,
            espLoot: true,
          },
          'BLACK MARKET LOOT',
          'Kraber .50-Cal Equipped + Fresh Purple Evo Pinged'
        );
      } else if (macroId === 'wraith_void') {
        handleResetStealth();
      } else if (macroId === 'horizon_skynade') {
        applyBatch(
          {
            espSkyNade: true,
            aiPathPredict: true,
            aiAutoBone: true,
          },
          'SKY-NADE SOLVER LIVE',
          '3.6s Arc Star Parabola Locked onto Balcony Squad'
        );
      } else if (macroId === 'octane_movement') {
        applyBatch(
          {
            superglideAssist: true,
            tapStrafeHelper: true,
            mantleJump: true,
            deathboxMacro: true,
            wallBounceAssist: true,
            autoBhop: true,
          },
          'MOVEMENT TECH ARMED',
          'Superglide + Neo Tap-Strafe + 140ms Armor Swap Active'
        );
      }
    },
    [applyBatch, handleResetStealth, handleRunGeminiCommand, settings.weaponProfile]
  );

  const handleKnock = useCallback(
    (targetName) => {
      setRankedRp((r) => r + 40);
      setKpCount((k) => k + 1);
      showBanner('ENEMY KNOCKED', `${targetName.toUpperCase()} ELIMINATED · +40 RP · +1 KP`);
    },
    [showBanner]
  );

  const handleSaveConfig = () => {
    const n = configs.length + 1;
    const newCfg = {
      id: `cfg-${Date.now()}`,
      name: `APEX_${settings.weaponProfile.replace(/\s+/g, '_').toUpperCase()}_S23_${n}.cfg`,
      source: 'Google Drive · Just now',
      heat: eacHeat,
      summary: `${settings.fovDegrees}° FOV · ${settings.weaponProfile} · AI Risk ${riskPct}%`,
      patch: {
        fovDegrees: settings.fovDegrees,
        smoothing: settings.smoothing,
        weaponProfile: settings.weaponProfile,
        aimTier: settings.aimTier,
        hybridTheme: settings.hybridTheme,
        aiPathPredict: settings.aiPathPredict,
        aiAutoBone: settings.aiAutoBone,
      },
    };
    setConfigs((prev) => [newCfg, ...prev]);
    setActiveConfigId(newCfg.id);
    showBanner('SYNCED TO DRIVE', `${newCfg.name} backed up to Google Drive`);
  };

  const handleBannerMouseDown = (e) => {
    if (e.target.closest('button')) return;
    setDragging(true);
    dragOffsetRef.current = { dx: e.clientX - pos.x, dy: e.clientY - pos.y };
  };

  const activeCatObj = CATEGORIES.find((c) => c.id === activeCat) || CATEGORIES[0];

  return (
    <div className="gv-stage" style={stageStyle}>
      {/* Live 60fps World's Edge Apex Arena with Gemini Splines, Google Lens Ring & Evo ESP */}
      <ApexViewport
        settings={settings}
        overlayVisible={overlayVisible}
        onTelemetry={setLiveTelemetry}
        onKnock={handleKnock}
      />

      {/* Top Apex Competitive HUD: Apex Gemini Brand + EAC Heat + AI Risk % + Ranked RP */}
      <ApexTopHud
        eacHeat={eacHeat}
        riskPct={riskPct}
        rankedRp={rankedRp}
        kpCount={kpCount}
        overlayVisible={overlayVisible}
        commsOpen={commsOpen}
        wheelOpen={wheelOpen}
        spotlightOpen={spotlightOpen}
        onToggleOverlay={() => setOverlayVisible((v) => !v)}
        onToggleComms={() => setCommsOpen((v) => !v)}
        onToggleWheel={() => setWheelOpen((v) => !v)}
        onToggleSpotlight={() => setSpotlightOpen((v) => !v)}
      />

      {/* Right-Docked Apex Legends Mod Menu (Google DeepMind AI × Rockstar Interaction UI Craft) */}
      <div
        className={`gv-menu-stack${overlayVisible ? '' : ' hidden'}${dragging ? ' dragging' : ''}`}
        style={{
          left: pos.x,
          top: pos.y,
          opacity: overlayVisible ? settings.overlayOpacity / 100 : 0,
          transform: overlayVisible ? 'translateX(0)' : 'translateX(26px)',
        }}
        role="application"
        aria-label="APEX GEMINI — Google × Rockstar AI Parody Mod Menu for Apex Legends"
      >
        <div className="gv-menu-main">
          {/* Google 4-Color Top Accent Hairline */}
          <div className="gv-google-bar" />

          {/* World's Edge Harvester & Apex Crest × Gemini Neural Graphic Header Banner */}
          <header className="gv-banner" onMouseDown={handleBannerMouseDown}>
            <svg className="gv-banner-art" viewBox="0 0 394 78" preserveAspectRatio="none" aria-hidden="true">
              {/* World's Edge Harvester Energy Beam */}
              <rect x="278" y="0" width="12" height="78" fill="#FF6E40" opacity="0.55" />
              <rect x="282" y="0" width="4" height="78" fill="#FFF3E0" opacity="0.85" />
              {/* World's Edge Volcanic Mountain Ridge Silhouette */}
              <path
                d="M0 78 L48 44 L96 62 L154 34 L210 58 L266 28 L318 52 L362 32 L394 52 L394 78 Z"
                fill="#090b12"
                opacity="0.72"
              />
              {/* Gemini Neural Trajectory Waves */}
              <path d="M0 54 Q100 32 200 54 T394 46" stroke="#8AB4F8" strokeWidth="1.6" fill="none" opacity="0.88" />
              <path d="M0 64 Q120 46 230 64 T394 58" stroke="#ffffff" strokeWidth="1" fill="none" opacity="0.45" />
              {/* Subtle Apex A-Chevron Watermark */}
              <path d="M332 10 L364 72 L348 72 L332 40 L316 72 L300 72 Z" fill="#ffffff" opacity="0.22" />
            </svg>

            <div className="gv-banner-left">
              <div className="gv-banner-title">
                <ApexCrest size={24} />
                <span>APEX GEMINI</span>
              </div>
              <div className="gv-banner-sub">{theme.tagline}</div>
            </div>

            <div className="gv-banner-right">
              <div className="gv-logo-g" title="Google DeepMind AI Engine">
                <GeminiSpark size={18} />
              </div>
              <div className="gv-logo-r" title="Rockstar UI Craft">
                R★
              </div>
            </div>
          </header>

          {/* Iconic Black Rockstar Sub-Header Strip + Live Apex Target Lock */}
          <div className="gv-subheader">
            <span className="gv-sub-left">{activeCatObj.title}</span>
            <span
              className="gv-sub-right"
              style={{ color: liveTelemetry.lockedName ? '#4ADE80' : '#8AB4F8' }}
            >
              {liveTelemetry.lockedName
                ? `✦ LOCK: ${liveTelemetry.lockedName.toUpperCase()} (${liveTelemetry.lockedDist}M)`
                : `AI RISK ${riskPct}% · HEAT ${eacHeat}/5`}
            </span>
          </div>

          {/* 5 Pure Apex Legends Category Tabs */}
          <nav className="gv-cat-bar" aria-label="Apex Mod Categories">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`gv-cat-btn${c.isAi ? ' ai-tab' : ''}${activeCat === c.id ? ' active' : ''}`}
                onClick={() => setActiveCat(c.id)}
              >
                {c.label}
              </button>
            ))}
          </nav>

          {/* Scrollable White-Inverted Rockstar Interaction Rows + Gemini AI Console */}
          <main className="gv-list-scroll">
            <HybridInteractionPanels
              activeCat={activeCat}
              settings={settings}
              updateSetting={updateSetting}
              applyBatch={applyBatch}
              onHoverDesc={setHoverDesc}
              lastAiLog={lastAiLog}
              onRunCommand={handleRunGeminiCommand}
              configs={configs}
              activeConfigId={activeConfigId}
              onSelectConfig={(cfg) => {
                setActiveConfigId(cfg.id);
                applyBatch(cfg.patch, 'DRIVE .CFG LOADED', cfg.name);
              }}
              onSaveConfig={handleSaveConfig}
              onOpenWheel={() => setWheelOpen(true)}
              onOpenComms={() => setCommsOpen(true)}
              onResetStealth={handleResetStealth}
              showBanner={showBanner}
            />
          </main>
        </div>

        {/* Separated Rockstar-Style Bottom Context Description Box */}
        <div className="gv-desc-box">
          <div>{hoverDesc}</div>
          <div className="gv-desc-foot">
            <span>FICTIONAL APEX LEGENDS UI PARODY · ZERO GAME ACCESS</span>
            <span>G AI · TAB LOADOUT · P MACROS · INS</span>
          </div>
        </div>
      </div>

      {/* Floating Gemini × Apex AI Spotlight Modal (G) */}
      {spotlightOpen && (
        <GeminiSpotlightModal
          lastAiLog={lastAiLog}
          onRunCommand={handleRunGeminiCommand}
          onClose={() => setSpotlightOpen(false)}
        />
      )}

      {/* 6-Slice Rockstar-Crafted Apex Loadout & Hop-Up Radial Wheel (TAB) */}
      {wheelOpen && (
        <WeaponWheelOverlay
          activeWeapon={settings.weaponProfile}
          onSelectWeapon={(w) =>
            updateSetting('weaponProfile', w, 'WEAPON EQUIPPED', `${w.toUpperCase()} 120HZ TENSOR`)
          }
          onAiOptimize={(w) => handleRunGeminiCommand(`tune ${w}`)}
          onClose={() => setWheelOpen(false)}
        />
      )}

      {/* Apex Tactical Legend Macros Wrist-Link (P) */}
      {commsOpen && (
        <ApexCommsPad
          eacHeat={eacHeat}
          rankedRp={rankedRp}
          onTriggerMacro={handleTriggerMacro}
          onClose={() => setCommsOpen(false)}
        />
      )}

      {/* Dramatic Apex × Rockstar Notification Banner */}
      {banner && (
        <div className="gv-mission-toast" role="status" aria-live="polite">
          <div className="gv-mission-title">{banner.title}</div>
          {banner.sub && <div className="gv-mission-sub">{banner.sub}</div>}
        </div>
      )}
    </div>
  );
}
