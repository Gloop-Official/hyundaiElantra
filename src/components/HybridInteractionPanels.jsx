import React from 'react';
import {
  AIM_TIERS,
  APEX_WEAPONS,
  HYBRID_THEMES,
  SWATCH_COLORS,
} from '../data/collabRockstarGoogleData';
import {
  InteractionCycleRow,
  InteractionHotkeyRow,
  InteractionStatSlider,
  InteractionToggleRow,
  M3Icon,
} from './HybridControls';
import { GeminiConsoleBlock } from './GeminiCommandBar';

export function HybridInteractionPanels({
  activeCat,
  settings,
  updateSetting,
  applyBatch,
  onHoverDesc,
  lastAiLog,
  onRunCommand,
  configs,
  activeConfigId,
  onSelectConfig,
  onSaveConfig,
  onOpenWheel,
  onOpenComms,
  onResetStealth,
  showBanner,
}) {
  // ============================================================
  // 1. ✦ GEMINI APEX AI CO-PILOT
  // ============================================================
  if (activeCat === 'ai') {
    return (
      <>
        <div className="gv-section-bar gemini-sec">
          <span>✦ GEMINI 2.5 APEX CO-PILOT</span>
          <span>LIVE INTENT ENGINE</span>
        </div>

        <GeminiConsoleBlock lastAiLog={lastAiLog} onRunCommand={onRunCommand} />

        <div className="gv-section-bar gemini-sec">
          <span>INTEGRATED APEX AI MODULES</span>
          <span>DEEPMIND VISION</span>
        </div>

        <InteractionToggleRow
          label="Neural Strafe Path Prediction"
          icon="timeline"
          aiTag
          checked={settings.aiPathPredict}
          onChange={(v) => updateSetting('aiPathPredict', v)}
          desc="Projects glowing +0.25s / +0.50s / +0.75s strafe-reversal curves ahead of Wraith, Horizon & Octane live on World's Edge."
          onHoverDesc={onHoverDesc}
        />

        <InteractionToggleRow
          label="AI Auto-Bone (Evo-Aware)"
          icon="psychology"
          aiTag
          checked={settings.aiAutoBone}
          onChange={(v) => updateSetting('aiAutoBone', v)}
          desc="Automatically targets HEAD once enemy Evo shield cracks below 40 HP, and aims CHEST on full-shield strafers."
          onHoverDesc={onHoverDesc}
        />

        <InteractionToggleRow
          label="0.4 Roller / MnK AI Humanizer"
          icon="fingerprint"
          aiTag
          checked={settings.aiHumanizer}
          onChange={(v) => updateSetting('aiHumanizer', v)}
          desc="Applies organic micro-deceleration & human aim jitter so Hideouts / EAC Detection Risk stays safely in the green."
          onHoverDesc={onHoverDesc}
        />

        <InteractionToggleRow
          label="Bangalore Smoke & Gas Vision AI"
          icon="blur_off"
          aiTag
          checked={settings.aiSmokeVision}
          onChange={(v) => updateSetting('aiSmokeVision', v)}
          desc="Neural edge-reconstruction highlights enemies hiding inside Bangalore Smoke and Caustic Nox Gas without a Digi Threat."
          onHoverDesc={onHoverDesc}
        />

        <InteractionToggleRow
          label="Prioritize Shield Battery Healers"
          icon="battery_charging_full"
          aiTag
          checked={settings.aiPrioritizeHealing}
          onChange={(v) => updateSetting('aiPrioritizeHealing', v)}
          desc="Locks onto Legends caught popping a Shield Battery or Phoenix Kit behind cover before they finish resetting."
          onHoverDesc={onHoverDesc}
        />

        <InteractionToggleRow
          label="AI Threat & KP Value Scorer"
          icon="radar"
          aiTag
          checked={settings.aiThreatScore}
          onChange={(v) => updateSetting('aiThreatScore', v)}
          desc="Computes real-time 0–99 Threat % and Ranked KP priority tags based on enemy Ult readiness & Evo tier."
          onHoverDesc={onHoverDesc}
        />

        <InteractionToggleRow
          label="Google Lens 4-Color Lock Ring"
          icon="center_focus_strong"
          aiTag
          checked={settings.aiLensScan}
          onChange={(v) => updateSetting('aiLensScan', v)}
          desc="Draws an animated Google Lens target-identification ring around your currently locked Apex Legend."
          onHoverDesc={onHoverDesc}
        />

        <InteractionToggleRow
          label="Live Gemini × Apex Callout Feed"
          icon="record_voice_over"
          aiTag
          checked={settings.aiCoachFeed}
          onChange={(v) => updateSetting('aiCoachFeed', v)}
          desc="Bottom-center live tactical callout feed tracking Wraith Phase, Horizon Ult, Mirage decoys & nearby Purple Evo swaps."
          onHoverDesc={onHoverDesc}
        />
      </>
    );
  }

  // ============================================================
  // 2. APEX AIMBOT & BALLISTICS
  // ============================================================
  if (activeCat === 'aimbot') {
    const tierOptions = AIM_TIERS.map((t) => ({ value: t.id, label: t.name }));
    const weaponOptions = APEX_WEAPONS.map((w) => ({ value: w.id, label: w.id }));
    const boneOptions = [
      { value: 'Head (Crit)', label: 'Head (Crit)' },
      { value: 'Neck', label: 'Neck' },
      { value: 'Chest (Safe)', label: 'Chest' },
    ];

    return (
      <>
        <div className="gv-section-bar">
          <span>APEX NEURAL AIMBOT</span>
          <span>BALLISTICS ENGINE</span>
        </div>

        <InteractionToggleRow
          label="Master Neural Aimbot"
          icon="gps_fixed"
          aiTag
          checked={settings.aimEnabled}
          onChange={(v) => updateSetting('aimEnabled', v)}
          desc="Enables magnetic Apex aim-assist lock on the live World's Edge arena. Move mouse & hold click to test beams & KP."
          onHoverDesc={onHoverDesc}
        />

        <InteractionCycleRow
          label="Aim Assist Profile"
          icon="tune"
          options={tierOptions}
          value={settings.aimTier}
          onChange={(id) => {
            const tier = AIM_TIERS.find((t) => t.id === id);
            if (tier) {
              applyBatch(
                { aimTier: id, ...tier.patch },
                tier.name.toUpperCase(),
                `EAC Heat ${tier.heat}/5 · ${tier.desc}`
              );
            }
          }}
          desc="Cycles between legal-feeling 0.4 Roller Legit, Master Beam AI, Predator Hard-Lock, and Silent-Aim Rage."
          onHoverDesc={onHoverDesc}
        />

        <InteractionCycleRow
          label="Active Apex Weapon"
          icon="swords"
          aiTag
          options={weaponOptions}
          value={settings.weaponProfile}
          onChange={(w) =>
            updateSetting('weaponProfile', w, 'WEAPON LOADED', `${w.toUpperCase()} 120HZ RECOIL TENSOR`)
          }
          desc="Loads per-gun Apex recoil pattern, hop-up curve & bullet drop velocity. Press TAB for the 6-slice Loadout Wheel."
          onHoverDesc={onHoverDesc}
        />

        <button
          type="button"
          className="gv-row"
          onClick={onOpenWheel}
          onMouseEnter={() =>
            onHoverDesc('Opens the 6-slice Rockstar-style Apex Loadout & Hop-Up Wheel with Gemini AI Auto-Tune.')
          }
        >
          <span className="gv-row-left">
            <M3Icon name="donut_large" className="gv-row-icon" />
            <span className="gv-row-label">Open Loadout &amp; Hop-Up Wheel</span>
            <span className="gv-row-badge">TAB</span>
          </span>
          <span className="gv-row-right">
            <M3Icon name="chevron_right" style={{ fontSize: 18 }} />
          </span>
        </button>

        <InteractionCycleRow
          label="Fallback Target Bone"
          icon="accessibility_new"
          options={boneOptions}
          value={settings.targetBone}
          onChange={(v) => updateSetting('targetBone', v)}
          desc="Used when AI Auto-Bone is disabled. Head prioritizes 2x Skullpiercer/Kraber crits; Chest minimizes miss rate."
          onHoverDesc={onHoverDesc}
        />

        <InteractionStatSlider
          label="Aimbot FOV Cone"
          value={settings.fovDegrees}
          min={6}
          max={36}
          unit="°"
          onChange={(v) => updateSetting('fovDegrees', v)}
          desc="Capture radius around crosshair. Staying under 15° keeps your gameplay looking natural to spectators."
          onHoverDesc={onHoverDesc}
        />

        <InteractionStatSlider
          label="Smoothing / Human Glide"
          value={settings.smoothing}
          min={2}
          max={85}
          unit="%"
          onChange={(v) => updateSetting('smoothing', v)}
          desc="Controls snap speed. 65%+ emulates smooth controller rotational assist; <15% locks instantaneously."
          onHoverDesc={onHoverDesc}
        />

        <InteractionStatSlider
          label="120Hz Jitter-Aim / Recoil AI"
          value={settings.recoilComp}
          min={0}
          max={100}
          unit="%"
          onChange={(v) => updateSetting('recoilComp', v)}
          desc="Neural recoil suppression cancelling Flatline horizontal kick, R-301 vertical climb, and Nemesis burst recoil."
          onHoverDesc={onHoverDesc}
        />

        <div className="gv-section-bar">
          <span>BALLISTICS &amp; TRIGGERS</span>
          <span>HIGH IMPACT</span>
        </div>

        <InteractionToggleRow
          label="Predator Target Lock Reticle"
          icon="close"
          badge="LOCK"
          checked={settings.predLockMarks}
          onChange={(v) => updateSetting('predLockMarks', v)}
          desc="Paints a high-contrast Apex crimson target lock diamond & bone indicator onto your locked enemy."
          onHoverDesc={onHoverDesc}
        />

        <InteractionToggleRow
          label="Digital Threat Thermal Tint"
          icon="filter_vintage"
          checked={settings.thermalScopeTint}
          onChange={(v) => updateSetting('thermalScopeTint', v)}
          desc="Applies an optional golden-amber Digital Threat optic atmosphere across the arena."
          onHoverDesc={onHoverDesc}
        />

        <InteractionToggleRow
          label="Silent-Aim Bullet Curve"
          icon="alt_route"
          badge="5/5 HEAT"
          checked={settings.silentRedirect}
          onChange={(v) =>
            updateSetting(
              'silentRedirect',
              v,
              v ? 'SILENT-AIM ENABLED' : 'SILENT-AIM OFF',
              v ? 'EAC Heat spiking to 5/5!' : 'Standard ballistics restored'
            )
          }
          desc="Redirects fired Apex projectiles mid-air to the enemy hitbox without snapping your camera. Max EAC detection risk."
          onHoverDesc={onHoverDesc}
        />

        <InteractionToggleRow
          label="PK / Kraber Auto-Triggerbot"
          icon="electric_bolt"
          badge="4/5 HEAT"
          checked={settings.autoTriggerbot}
          onChange={(v) => updateSetting('autoTriggerbot', v)}
          desc="Automatically fires choked Peacekeeper & Kraber shots the frame a hitbox intersects your crosshair."
          onHoverDesc={onHoverDesc}
        />

        <InteractionToggleRow
          label="Projectile Lead & Bullet Drop Arc"
          icon="show_chart"
          checked={settings.aimDropArc}
          onChange={(v) => updateSetting('aimDropArc', v)}
          desc="Draws parabolic Apex bullet gravity drop & horizontal travel lead indicator for 100–250m shots."
          onHoverDesc={onHoverDesc}
        />

        <InteractionToggleRow
          label="Ignore Knocked / Knockdown Shields"
          icon="person_off"
          checked={settings.ignoreKnocked}
          onChange={(v) => updateSetting('ignoreKnocked', v)}
          desc="Prevents aimbot from sticking to downed players holding Purple/Gold knockdown shields during a squad wipe."
          onHoverDesc={onHoverDesc}
        />

        <InteractionToggleRow
          label="Show FOV Ring, Tether & Tracers"
          icon="radio_button_checked"
          checked={settings.showFovCircle}
          onChange={(v) =>
            applyBatch({ showFovCircle: v, aimLockLines: v, aimTracers: v })
          }
          desc="Toggles the live FOV capture circle, magnetic lock line, and colored ammo tracers on the viewport."
          onHoverDesc={onHoverDesc}
        />

        <InteractionHotkeyRow
          label="Aimbot Hold Keybind"
          icon="keyboard"
          value={settings.aimKey}
          onChange={(k) => updateSetting('aimKey', k)}
          desc="Click and press any key to rebind your fictional Apex aimbot trigger key."
          onHoverDesc={onHoverDesc}
        />
      </>
    );
  }

  // ============================================================
  // 3. GOOGLE LENS × APEX WALL ESP
  // ============================================================
  if (activeCat === 'esp') {
    const themeOptions = Object.values(HYBRID_THEMES).map((t) => ({
      value: t.id,
      label: t.label,
    }));
    const chamsOptions = [
      { value: 'evo', label: 'Evo Armor Tier' },
      { value: 'gemini', label: 'Gemini Neural' },
      { value: 'bloodhound', label: 'Bloodhound Red' },
      { value: 'seer', label: 'Seer Heartbeat' },
    ];

    return (
      <>
        <div className="gv-section-bar">
          <span>APEX LEGENDS WALL VISION</span>
          <span>GOOGLE LENS AI</span>
        </div>

        <InteractionToggleRow
          label="Master Apex ESP"
          icon="visibility"
          aiTag
          checked={settings.espEnabled}
          onChange={(v) => updateSetting('espEnabled', v)}
          desc="Master switch for enemy skeletons, Evo armor bars, Ult cooldowns, Mirage filter, Deathbox swaps, and Ring 3 radar."
          onHoverDesc={onHoverDesc}
        />

        <InteractionCycleRow
          label="Overlay Color Theme"
          icon="palette"
          options={themeOptions}
          value={settings.hybridTheme}
          onChange={(v) => {
            const t = HYBRID_THEMES[v];
            updateSetting('hybridTheme', v, t.label.toUpperCase(), t.tagline);
          }}
          desc="Switch live between Apex Predator Crimson, World's Edge Neon, and ALGS Champion Evo Purple themes."
          onHoverDesc={onHoverDesc}
        />

        <InteractionCycleRow
          label="Legend Glow / Chams Shader"
          icon="gradient"
          aiTag
          options={chamsOptions}
          value={settings.chamsMode}
          onChange={(v) => updateSetting('chamsMode', v)}
          desc="Highlights Legends through cover by their exact Evo Shield tier (Blue/Purple/Red), Gemini Glow, Bloodhound Red, or Seer Cyan."
          onHoverDesc={onHoverDesc}
        />

        <div className="gv-swatch-strip" aria-label="ESP Highlight Color Swatches">
          {SWATCH_COLORS.map((c) => (
            <button
              key={c.id}
              type="button"
              className={`gv-swatch${settings.espColor === c.id ? ' active' : ''}`}
              style={{ background: c.hex }}
              title={c.name}
              onClick={() => updateSetting('espColor', c.id)}
              onMouseEnter={() => onHoverDesc(`FOV & Accent Highlight: ${c.name}`)}
            />
          ))}
        </div>

        <InteractionToggleRow
          label="Segmented Evo Shield & HP Bars"
          icon="shield"
          checked={settings.espEvoBars}
          onChange={(v) => applyBatch({ espEvoBars: v, espBox: v, espSkeleton: v })}
          desc="Draws Apex 4-bar White/Blue/Purple/Red Evo shields, bone skeleton, and exact HP bars above every enemy."
          onHoverDesc={onHoverDesc}
        />

        <InteractionToggleRow
          label="Enemy Tactical Q & Ultimate Timers"
          icon="timer"
          aiTag
          checked={settings.espAbilityCD}
          onChange={(v) => updateSetting('espAbilityCD', v)}
          desc="Displays live Legend cooldowns (Wraith Q Phase Ready, Horizon Black Hole 96%, Octane Battery 2.4s)."
          onHoverDesc={onHoverDesc}
        />

        <InteractionToggleRow
          label="Equipped Weapon Through Walls"
          icon="swords"
          checked={settings.espWeaponsThroughWalls}
          onChange={(v) => updateSetting('espWeaponsThroughWalls', v)}
          desc="Outlines enemy R-99, Peacekeeper, and Nemesis silhouettes straight through Fragment East walls."
          onHoverDesc={onHoverDesc}
        />

        <InteractionToggleRow
          label="Mirage Holo-Decoy AI Filter"
          icon="auto_fix_high"
          aiTag
          checked={settings.espMirageFilter}
          onChange={(v) => updateSetting('espMirageFilter', v)}
          desc="Google Lens Vision identifies Mirage holo-decoys at 99.4% accuracy and prevents your aimbot from locking fake clones."
          onHoverDesc={onHoverDesc}
        />

        <InteractionToggleRow
          label="Arc Star Sky-Nade AI Planner"
          icon="rocket_launch"
          aiTag
          checked={settings.espSkyNade}
          onChange={(v) => updateSetting('espSkyNade', v)}
          desc="Projects a live 3.6s vertical Arc Star Sky-Nade parabola onto balcony enemies for instant 100 Evo shield cracks."
          onHoverDesc={onHoverDesc}
        />

        <InteractionToggleRow
          label="Deathbox Fresh Evo Swap ESP"
          icon="inventory_2"
          checked={settings.espDeathboxSwap}
          onChange={(v) => applyBatch({ espDeathboxSwap: v, espLoot: v })}
          desc="Highlights nearby deathboxes holding uncracked Purple/Red Evo armor plus Shield Batteries & Care Package loot."
          onHoverDesc={onHoverDesc}
        />

        <InteractionToggleRow
          label="World's Edge Ring 3 Radar & Route"
          icon="map"
          aiTag
          checked={settings.espMapsRadar}
          onChange={(v) => applyBatch({ espMapsRadar: v, ringRoutePath: v })}
          desc="Displays the bottom-left Fragment East Ring 3 radar with live enemy blips and an AI ground rotation lane."
          onHoverDesc={onHoverDesc}
        />

        <InteractionToggleRow
          label="Off-Screen 3rd-Party Squad Arrows"
          icon="warning"
          checked={settings.espThirdPartyArrows}
          onChange={(v) => updateSetting('espThirdPartyArrows', v)}
          desc="Directional edge chevrons warning when a Conduit or Valkyrie 3rd-party squad is closing within 150m."
          onHoverDesc={onHoverDesc}
        />
      </>
    );
  }

  // ============================================================
  // 4. APEX SOURCE-ENGINE MOVEMENT TECH
  // ============================================================
  if (activeCat === 'movement') {
    return (
      <>
        <div className="gv-section-bar">
          <span>APEX MOVEMENT MACROS</span>
          <span>SOURCE ENGINE AI</span>
        </div>

        <InteractionToggleRow
          label="1-Frame Superglide AI"
          icon="bolt"
          aiTag
          checked={settings.superglideAssist}
          onChange={(v) => updateSetting('superglideAssist', v)}
          desc="Gemini reads mantle completion frames and triggers exact Jump + Crouch timing for 98% consistent Apex superglides."
          onHoverDesc={onHoverDesc}
        />

        <InteractionToggleRow
          label="Neo Tap-Strafe Lurch Engine"
          icon="u_turn_right"
          checked={settings.tapStrafeHelper}
          onChange={(v) => updateSetting('tapStrafeHelper', v)}
          desc="Automates crisp W-scroll forward lurches mid-air for instant 180° Octane pad & Horizon Gravity Lift redirects."
          onHoverDesc={onHoverDesc}
        />

        <InteractionToggleRow
          label="Streamer Bldg Mantle Jump"
          icon="elevator"
          checked={settings.mantleJump}
          onChange={(v) => updateSetting('mantleJump', v)}
          desc="Automates Fragment East zipline shaft mantle super-jumps directly onto top floor roofs."
          onHoverDesc={onHoverDesc}
        />

        <InteractionToggleRow
          label="140ms Moving Deathbox Swap"
          icon="shield"
          badge="MACRO"
          checked={settings.deathboxMacro}
          onChange={(v) => updateSetting('deathboxMacro', v)}
          desc="Auto-grabs fresh Purple/Red Evo armor from deathboxes in 140ms while continuing to strafe away from bullets."
          onHoverDesc={onHoverDesc}
        />

        <InteractionToggleRow
          label="Wall-Bounce Fatigue Helper"
          icon="sports_gymnastics"
          checked={settings.wallBounceAssist}
          onChange={(v) => updateSetting('wallBounceAssist', v)}
          desc="Times jump-fatigue wall-bounces cleanly off Fragment crates without losing ADS crosshair placement."
          onHoverDesc={onHoverDesc}
        />

        <InteractionToggleRow
          label="Auto Bunny-Hop Shield Heals"
          icon="directions_run"
          checked={settings.autoBhop}
          onChange={(v) => updateSetting('autoBhop', v)}
          desc="Preserves slide-hop momentum downhill around Harvester & Lava Siphon while popping Shield Batteries."
          onHoverDesc={onHoverDesc}
        />

        <InteractionStatSlider
          label="Menu Glass Opacity"
          value={settings.overlayOpacity}
          min={60}
          max={100}
          unit="%"
          onChange={(v) => updateSetting('overlayOpacity', v)}
          desc="Adjusts overlay transparency over your live Apex Legends viewport."
          onHoverDesc={onHoverDesc}
        />
      </>
    );
  }

  // ============================================================
  // 5. ALGS STEALTH & GOOGLE DRIVE .CFG PROFILES
  // ============================================================
  return (
    <>
      <div className="gv-section-bar">
        <span>ALGS STEALTH &amp; ANTI-HEAT</span>
        <span>OBS SAFE</span>
      </div>

      <InteractionToggleRow
        label="OBS / Discord Stream-Proof Mask"
        icon="visibility_off"
        badge="-2 HEAT"
        checked={settings.streamProofMask}
        onChange={(v) =>
          updateSetting(
            'streamProofMask',
            v,
            v ? 'STREAM-PROOF ACTIVE' : 'STREAM-PROOF OFF',
            v ? 'Overlay hidden from OBS/Twitch capture · EAC Heat lowered' : 'Capture mask disengaged'
          )
        }
        desc="Excludes the parody overlay from OBS Studio & Discord screen capture and lowers your EAC detection risk."
        onHoverDesc={onHoverDesc}
      />

      <InteractionToggleRow
        label="Live Apex Spectator Watchdog"
        icon="groups"
        aiTag
        checked={settings.spectatorWatchdog}
        onChange={(v) => updateSetting('spectatorWatchdog', v)}
        desc="Alerts you immediately when eliminated players spectate you and signals Gemini to soften aim snap speed."
        onHoverDesc={onHoverDesc}
      />

      <InteractionToggleRow
        label="Colorblind High-Contrast Evo"
        icon="contrast"
        checked={settings.colorblindMode}
        onChange={(v) => updateSetting('colorblindMode', v)}
        desc="Applies Okabe-Ito colorblind-accessible palettes to White, Blue, Purple, and Red Evo shield bars."
        onHoverDesc={onHoverDesc}
      />

      <div className="gv-action-bar">
        <button type="button" className="gv-btn-primary" onClick={onResetStealth}>
          <M3Icon name="verified_user" style={{ fontSize: 15 }} />
          <span>0.4 ALGS Safe Reset</span>
        </button>
        <button type="button" className="gv-btn-ghost" onClick={onOpenComms}>
          <M3Icon name="watch" style={{ fontSize: 15 }} />
          <span>Macros (P)</span>
        </button>
      </div>

      <div className="gv-section-bar gemini-sec">
        <span>GOOGLE DRIVE APEX .CFG PROFILES</span>
        <span>{configs.length} SYNCED</span>
      </div>

      {configs.map((cfg) => (
        <button
          key={cfg.id}
          type="button"
          className={`gv-config-item${activeConfigId === cfg.id ? ' active' : ''}`}
          onClick={() => onSelectConfig(cfg)}
          onMouseEnter={() => onHoverDesc(`${cfg.source} · ${cfg.summary}`)}
        >
          <div style={{ minWidth: 0 }}>
            <div className="gv-config-name">{cfg.name}</div>
            <div className="gv-config-sub">{cfg.summary}</div>
          </div>
          <span className="gv-row-badge">{cfg.heat}/5</span>
        </button>
      ))}

      <div className="gv-action-bar">
        <button type="button" className="gv-btn-primary" onClick={onSaveConfig}>
          <M3Icon name="cloud_upload" style={{ fontSize: 15 }} />
          <span>Save .CFG to Google Drive</span>
        </button>
        <button
          type="button"
          className="gv-btn-ghost"
          onClick={() =>
            showBanner('DRIVE LINK COPIED', 'drive.google.com/apex-gemini/pred_beam_s23.cfg')
          }
        >
          <M3Icon name="share" style={{ fontSize: 15 }} />
          <span>Share</span>
        </button>
      </div>
    </>
  );
}
