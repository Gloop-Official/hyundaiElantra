import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  APEX_COACH_FEED,
  HYBRID_THEMES,
  SWATCH_COLORS,
  WEAPON_MAP,
} from '../data/collabRockstarGoogleData';
import { M3Icon } from './HybridControls';

const ENEMIES_SEED = [
  {
    id: 'wraith',
    name: 'TTV_Wraith_99',
    shortName: 'Wraith',
    legendClass: 'Skirmisher',
    weapon: 'R-99',
    ability: 'Q: Phase Ready',
    evoTier: 'purple',
    evoSegments: 4,
    maxShield: 100,
    baseX: 0.14,
    baseY: 0.57,
    rangeX: 0.055,
    speed: 0.72,
    phase: 0.4,
    scale: 1.04,
    distance: 68,
    eta: '1.8s → Crate',
    threat: 'High',
    occludedPhase: true,
  },
  {
    id: 'octane',
    name: 'Octane_Stim420',
    shortName: 'Octane',
    legendClass: 'Skirmisher',
    weapon: 'Peacekeeper',
    ability: 'Q: Stim Active · Pad 88%',
    evoTier: 'blue',
    evoSegments: 3,
    maxShield: 75,
    baseX: 0.47,
    baseY: 0.54,
    rangeX: 0.12,
    speed: 1.25,
    phase: 2.1,
    scale: 0.88,
    distance: 92,
    eta: '1.1s → Mid',
    threat: 'Aggressive',
    occludedPhase: false,
  },
  {
    id: 'horizon',
    name: 'Horizon_GravLift',
    shortName: 'Horizon',
    legendClass: 'Skirmisher',
    weapon: 'Nemesis',
    ability: 'Ult: Black Hole 96%',
    evoTier: 'red',
    evoSegments: 5,
    maxShield: 125,
    baseX: 0.78,
    baseY: 0.37,
    rangeX: 0.06,
    speed: 0.58,
    phase: 4.0,
    scale: 0.78,
    distance: 128,
    eta: '2.6s → Roof',
    threat: 'Elevated',
    occludedPhase: false,
  },
  {
    id: 'path',
    name: 'Pathfinder_Zip',
    shortName: 'Pathfinder',
    legendClass: 'Skirmisher',
    weapon: 'Wingman',
    ability: 'Q: Grapple 4s',
    evoTier: 'white',
    evoSegments: 2,
    maxShield: 50,
    baseX: 0.89,
    baseY: 0.60,
    rangeX: 0.04,
    speed: 0.66,
    phase: 1.3,
    scale: 0.76,
    distance: 154,
    eta: '3.2s → Pillar',
    threat: 'Low',
    occludedPhase: true,
  },
];

const LOOT_ITEMS = [
  { id: 'kraber', name: 'Kraber .50-Cal', priceTag: 'Care Package · In stock', x: 0.61, y: 0.70, distance: 38, color: '#EA4335' },
  { id: 'turbo', name: 'Gold Turbocharger', priceTag: 'Hop-Up · Best Value', x: 0.37, y: 0.76, distance: 51, color: '#FBBC04' },
];

const DEATHBOX_SWAP = {
  x: 0.23,
  y: 0.72,
  distance: 19,
  name: 'Deathbox · Purple Swap',
  sub: 'Fresh 100 Evo · 140ms macro',
  color: '#A142F4',
};

const EVO_COLORS = {
  normal: {
    white: '#E8EAED',
    blue: '#4285F4',
    purple: '#A142F4',
    red: '#EA4335',
  },
  colorblind: {
    white: '#F1F3F4',
    blue: '#0072B2',
    purple: '#CC79A7',
    red: '#E69F00',
  },
};

function drawRoundRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export default function ApexViewport({ settings: rawSettings, overlayVisible, onTelemetry, onKnock }) {
  const [coachIdx, setCoachIdx] = useState(0);

  // Rotate live Apex × Gemini tactical callout feed
  useEffect(() => {
    const id = setInterval(() => {
      setCoachIdx((i) => (i + 1) % APEX_COACH_FEED.length);
    }, 4600);
    return () => clearInterval(id);
  }, []);

  // Normalize Apex Gemini settings cleanly for the 60fps World's Edge canvas engine
  const settings = useMemo(() => {
    const swatchHex =
      SWATCH_COLORS.find((c) => c.id === rawSettings.espColor)?.hex || '#DA292A';
    const boneLower = (rawSettings.targetBone || 'head').toLowerCase();
    const bonePriority = boneLower.includes('head')
      ? 'head'
      : boneLower.includes('chest')
        ? 'chest'
        : 'neck';

    return {
      ...rawSettings,
      fovColor: swatchHex,
      bonePriority,
      headshotBias: rawSettings.aiAutoBone ? 68 : 48,
      aimFovRing: rawSettings.showFovCircle,
      aimSnapLine: rawSettings.aimLockLines,
      aimLeadDot: rawSettings.aimLeadPrediction,
      aimLockHalo: rawSettings.predLockMarks || rawSettings.aiLensScan,
      aimDamagePills: rawSettings.aimHitPopups,
      recoilEnabled: rawSettings.recoilComp > 0,
      recoilStrength: rawSettings.recoilComp,
      jitterAim: rawSettings.aiHumanizer,
      triggerDelayMs: 45,
      maxDistance: 250,
      espCards: rawSettings.espBox,
      espCardStyle: 'tactical',
      espLegendGlow: rawSettings.espChams,
      glowStyle: rawSettings.chamsMode,
      espDeathboxSwaps: rawSettings.espDeathboxSwap,
      espLootTags: rawSettings.espLoot,
      espMapsPath: rawSettings.espTrajectories,
      espShieldBars: rawSettings.espEvoBars,
      espHealTimers: rawSettings.espAbilityCD,
      espAbilityStatus: rawSettings.espAbilityCD,
      espLandmarks: rawSettings.espDistance,
      colorblindSafe: rawSettings.colorblindMode,
      wcagContrast: false,
      triggers: {
        ignoreMirageDecoys: rawSettings.espMirageFilter,
        prioritizeHealing: rawSettings.aiPrioritizeHealing,
      },
    };
  }, [rawSettings]);

  const canvasRef = useRef(null);
  const mouseRef = useRef({ x: 0.5, y: 0.5, down: false });
  const overlayVisRef = useRef(overlayVisible);
  overlayVisRef.current = overlayVisible;
  const telemetryCallbackRef = useRef(onTelemetry);
  telemetryCallbackRef.current = onTelemetry;
  const knockCallbackRef = useRef(onKnock);
  knockCallbackRef.current = onKnock;
  const lastTelemetryKeyRef = useRef('');

  const combatRef = useRef({
    assistX: window.innerWidth * 0.5,
    assistY: window.innerHeight * 0.5,
    kickY: 0,
    kickX: 0,
    flash: 0,
    hitMarker: 0,
    hitCrit: false,
    kills: 7,
    damage: 2480,
    rp: 184,
    lastElim: 'SweatyBaldy',
    tracers: [],
    popups: [],
    shots: [],
    vitals: ENEMIES_SEED.reduce((acc, e) => {
      acc[e.id] = {
        shield: e.id === 'octane' ? 20 : e.maxShield,
        hp: 100,
        respawnAt: 0,
        healingUntil: e.id === 'octane' ? performance.now() + 4500 : 0,
      };
      return acc;
    }, {}),
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };
    resize();
    window.addEventListener('resize', resize);

    const onWinMouseMove = (e) => {
      mouseRef.current.x = e.clientX / window.innerWidth;
      mouseRef.current.y = e.clientY / window.innerHeight;
    };
    window.addEventListener('mousemove', onWinMouseMove);

    let lastFireTime = 0;

    const render = (now) => {
      const t = now * 0.001;
      const combat = combatRef.current;
      const weapon = WEAPON_MAP[settings.weaponProfile] || WEAPON_MAP['Flatline'];
      ctx.save();
      ctx.scale(dpr, dpr);

      const isDarkCard = true;
      const hybridTheme = HYBRID_THEMES[settings.hybridTheme] || HYBRID_THEMES.apexPredator;
      const primaryAccent = hybridTheme.accent;

      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;
      const parallaxX = (mx - 0.5) * -28;
      const parallaxY = (my - 0.5) * -14;
      const rawCrosshairX = width * 0.5 + (mx - 0.5) * width * 0.54;
      const rawCrosshairY = height * 0.5 + (my - 0.5) * height * 0.48;
      const fovRadiusPx = settings.fovDegrees * 7.2;

      // ------------------------------------------------------------
      // 1. STYLIZED WORLD'S EDGE / FRAGMENT EAST SKY & ENVIRONMENT
      // ------------------------------------------------------------
      const skyGrad = ctx.createLinearGradient(0, 0, 0, height * 0.62);
      skyGrad.addColorStop(0, '#121524');
      skyGrad.addColorStop(0.45, '#2A233A');
      skyGrad.addColorStop(0.78, '#6B3B45');
      skyGrad.addColorStop(1, '#C97B4B');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height);

      const sunX = width * 0.62 + parallaxX * 0.25;
      const sunY = height * 0.39 + parallaxY * 0.2;
      const sunGlow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, width * 0.34);
      sunGlow.addColorStop(0, 'rgba(255, 224, 165, 0.55)');
      sunGlow.addColorStop(0.35, 'rgba(240, 134, 72, 0.22)');
      sunGlow.addColorStop(1, 'rgba(240, 134, 72, 0)');
      ctx.fillStyle = sunGlow;
      ctx.fillRect(0, 0, width, height * 0.75);

      // Harvester Beam
      const beamX = width * 0.33 + parallaxX * 0.3;
      const beamGrad = ctx.createLinearGradient(beamX - 28, 0, beamX + 28, 0);
      beamGrad.addColorStop(0, 'rgba(255, 110, 64, 0)');
      beamGrad.addColorStop(0.5, 'rgba(255, 130, 74, 0.34)');
      beamGrad.addColorStop(1, 'rgba(255, 110, 64, 0)');
      ctx.fillStyle = beamGrad;
      ctx.fillRect(beamX - 28, 0, 56, height * 0.48);

      // Ring 3 Wall
      const ringX = width * 0.08 + parallaxX * 0.35;
      const ringGrad = ctx.createLinearGradient(ringX - 60, 0, ringX + 24, 0);
      ringGrad.addColorStop(0, 'rgba(255, 88, 36, 0.32)');
      ringGrad.addColorStop(0.75, 'rgba(255, 132, 48, 0.16)');
      ringGrad.addColorStop(1, 'rgba(255, 132, 48, 0)');
      ctx.fillStyle = ringGrad;
      ctx.fillRect(0, 0, ringX + 24, height);
      ctx.strokeStyle = `rgba(255, 160, 82, ${0.4 + Math.sin(t * 3) * 0.12})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(ringX, 0);
      ctx.lineTo(ringX - 18, height);
      ctx.stroke();

      // Dropship
      const shipX = ((t * 14) % (width + 240)) - 120;
      const shipY = height * 0.16 + Math.sin(t * 0.9) * 5;
      ctx.save();
      ctx.fillStyle = 'rgba(24, 22, 34, 0.72)';
      ctx.beginPath();
      ctx.moveTo(shipX - 38, shipY);
      ctx.lineTo(shipX + 26, shipY - 8);
      ctx.lineTo(shipX + 44, shipY + 2);
      ctx.lineTo(shipX + 18, shipY + 10);
      ctx.lineTo(shipX - 30, shipY + 7);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(130, 210, 255, 0.7)';
      ctx.fillRect(shipX - 34, shipY + 2, 10, 3);
      ctx.restore();

      // Distant volcanic ridge
      ctx.fillStyle = '#2A2233';
      ctx.beginPath();
      ctx.moveTo(0, height * 0.54);
      ctx.lineTo(width * 0.14 + parallaxX * 0.35, height * 0.36);
      ctx.lineTo(width * 0.27 + parallaxX * 0.35, height * 0.44);
      ctx.lineTo(width * 0.43 + parallaxX * 0.35, height * 0.33);
      ctx.lineTo(width * 0.58 + parallaxX * 0.35, height * 0.45);
      ctx.lineTo(width * 0.77 + parallaxX * 0.35, height * 0.31);
      ctx.lineTo(width * 0.92 + parallaxX * 0.35, height * 0.42);
      ctx.lineTo(width, height * 0.39);
      ctx.lineTo(width, height * 0.65);
      ctx.lineTo(0, height * 0.65);
      ctx.closePath();
      ctx.fill();

      // Outpost deck
      const groundY = height * 0.52 + parallaxY * 0.5;
      const groundGrad = ctx.createLinearGradient(0, groundY, 0, height);
      groundGrad.addColorStop(0, '#362D38');
      groundGrad.addColorStop(0.35, '#25212A');
      groundGrad.addColorStop(1, '#16151C');
      ctx.fillStyle = groundGrad;
      ctx.fillRect(0, groundY, width, height - groundY);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
      ctx.lineWidth = 1;
      for (let i = -8; i <= 8; i++) {
        ctx.beginPath();
        ctx.moveTo(width * 0.5 + i * 70 + parallaxX * 0.5, groundY);
        ctx.lineTo(width * 0.5 + i * 240 + parallaxX * 1.1, height);
        ctx.stroke();
      }
      for (let j = 1; j <= 6; j++) {
        const yLine = groundY + Math.pow(j / 6, 1.65) * (height - groundY);
        ctx.beginPath();
        ctx.moveTo(0, yLine);
        ctx.lineTo(width, yLine);
        ctx.stroke();
      }

      const ox = parallaxX * 0.85;
      const oy = parallaxY * 0.65;

      // Fragment Streamer Building Balcony (Horizon high ground)
      ctx.fillStyle = '#201E28';
      ctx.fillRect(width * 0.67 + ox, height * 0.38 + oy, width * 0.24, height * 0.24);
      ctx.fillStyle = '#3B3647';
      ctx.fillRect(width * 0.66 + ox, height * 0.37 + oy, width * 0.26, 12);
      ctx.fillStyle = '#D96B38';
      ctx.fillRect(width * 0.67 + ox, height * 0.39 + oy, width * 0.14, 4);

      // Supply Crate Cover (Wraith)
      ctx.fillStyle = '#2B2836';
      ctx.fillRect(width * 0.08 + ox, height * 0.56 + oy, width * 0.12, height * 0.11);
      ctx.fillStyle = '#474357';
      ctx.fillRect(width * 0.08 + ox, height * 0.56 + oy, width * 0.12, 8);
      ctx.fillStyle = '#E09F3E';
      ctx.fillRect(width * 0.095 + ox, height * 0.59 + oy, 26, 4);

      // Far-right industrial pillar
      ctx.fillStyle = '#24222D';
      ctx.fillRect(width * 0.88 + ox, height * 0.47 + oy, width * 0.08, height * 0.24);

      // ------------------------------------------------------------
      // 2. APEX DEATHBOX SWAP & GROUND LOOT (GOOGLE SHOPPING TAGS)
      // ------------------------------------------------------------
      // Iconic Glowing Purple Apex Deathbox
      {
        const dx = DEATHBOX_SWAP.x * width + parallaxX;
        const dy = DEATHBOX_SWAP.y * height + parallaxY * 0.8;
        ctx.save();
        // Vertical Purple Loot Pillar Glow
        const beam = ctx.createLinearGradient(dx, dy - 42, dx, dy);
        beam.addColorStop(0, 'rgba(161, 66, 244, 0)');
        beam.addColorStop(1, 'rgba(161, 66, 244, 0.38)');
        ctx.fillStyle = beam;
        ctx.fillRect(dx - 16, dy - 42, 32, 42);

        // Angled Apex Deathbox container
        ctx.fillStyle = '#2D2A3A';
        drawRoundRect(ctx, dx - 18, dy - 10, 36, 16, 4);
        ctx.fill();
        ctx.fillStyle = '#A142F4';
        ctx.fillRect(dx - 14, dy - 5, 28, 4);
        ctx.restore();

        if (settings.espEnabled && settings.espDeathboxSwaps && DEATHBOX_SWAP.distance <= settings.maxDistance) {
          const title = `${DEATHBOX_SWAP.name} · ${DEATHBOX_SWAP.distance}m`;
          ctx.save();
          ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
          const tw = ctx.measureText(title).width;
          ctx.font = '500 9.5px "Roboto", sans-serif';
          const sw = ctx.measureText(DEATHBOX_SWAP.sub).width;
          const pillW = Math.max(tw, sw) + 34;
          const pillH = 34;
          const px = dx - pillW / 2;
          const py = dy - 58;

          ctx.strokeStyle = 'rgba(161, 66, 244, 0.75)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(dx, dy - 12);
          ctx.lineTo(dx, py + pillH);
          ctx.stroke();

          ctx.shadowColor = 'rgba(0,0,0,0.3)';
          ctx.shadowBlur = 10;
          ctx.fillStyle = isDarkCard ? 'rgba(30, 31, 32, 0.95)' : 'rgba(255, 255, 255, 0.96)';
          drawRoundRect(ctx, px, py, pillW, pillH, 12);
          ctx.fill();
          ctx.shadowBlur = 0;

          ctx.fillStyle = '#A142F4';
          ctx.beginPath();
          ctx.arc(px + 13, py + pillH / 2, 4.5, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = isDarkCard ? '#E3E3E3' : '#1F1F1F';
          ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
          ctx.fillText(title, px + 24, py + 14);
          ctx.fillStyle = isDarkCard ? '#D0BCFF' : '#6750A4';
          ctx.font = '500 9.5px "Roboto", sans-serif';
          ctx.fillText(`⚡ ${DEATHBOX_SWAP.sub}`, px + 24, py + 27);
          ctx.restore();
        }
      }

      LOOT_ITEMS.forEach((item) => {
        const lx = item.x * width + parallaxX;
        const ly = item.y * height + parallaxY * 0.8;

        ctx.save();
        const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 26);
        glow.addColorStop(0, `${item.color}AA`);
        glow.addColorStop(1, `${item.color}00`);
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(lx, ly, 26, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = item.color;
        drawRoundRect(ctx, lx - 12, ly - 5, 24, 10, 4);
        ctx.fill();
        ctx.restore();

        if (settings.espEnabled && settings.espLootTags && item.distance <= settings.maxDistance) {
          const tagText = `${item.name} · ${item.distance}m`;
          const subTag = item.priceTag;
          ctx.save();
          ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
          const tw = ctx.measureText(tagText).width;
          ctx.font = '500 9.5px "Roboto", sans-serif';
          const sw = ctx.measureText(subTag).width;
          const pillW = Math.max(tw, sw) + 34;
          const pillH = 34;
          const px = lx - pillW / 2;
          const py = ly - 48;

          ctx.strokeStyle = isDarkCard ? 'rgba(255,255,255,0.4)' : 'rgba(255,255,255,0.85)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(lx, ly - 8);
          ctx.lineTo(lx, py + pillH);
          ctx.stroke();

          ctx.shadowColor = 'rgba(0,0,0,0.28)';
          ctx.shadowBlur = 10;
          ctx.fillStyle = isDarkCard ? 'rgba(30, 31, 32, 0.94)' : 'rgba(255, 255, 255, 0.95)';
          drawRoundRect(ctx, px, py, pillW, pillH, 12);
          ctx.fill();
          ctx.shadowBlur = 0;

          ctx.fillStyle = item.color;
          ctx.beginPath();
          ctx.arc(px + 13, py + pillH / 2, 4.5, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = isDarkCard ? '#E3E3E3' : '#1F1F1F';
          ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
          ctx.fillText(tagText, px + 24, py + 14);

          ctx.fillStyle = isDarkCard ? '#81C995' : '#137333';
          ctx.font = '500 9.5px "Roboto", sans-serif';
          ctx.fillText(`● ${subTag}`, px + 24, py + 27);
          ctx.restore();
        }
      });

      // ------------------------------------------------------------
      // 3. COMPUTE ENEMIES + MIRAGE DECOY + APEX TARGET SELECTION
      // ------------------------------------------------------------
      const evoMap = settings.colorblindSafe ? EVO_COLORS.colorblind : EVO_COLORS.normal;
      let lockedTarget = null;
      let bestScore = Infinity;

      // Running Mirage Decoy Easter Egg!
      const decoyCycle = (t * 0.14) % 1;
      const decoyX = (0.28 + decoyCycle * 0.44) * width + ox;
      const decoyY = height * 0.62 + oy - Math.abs(Math.sin(t * 7)) * 3;
      const decoyHeadY = decoyY - 62;

      const enemyStates = ENEMIES_SEED.map((e) => {
        const v = combat.vitals[e.id];
        if (v.respawnAt && now >= v.respawnAt) {
          v.shield = e.maxShield;
          v.hp = 100;
          v.respawnAt = 0;
          v.healingUntil = 0;
        }
        if (v.healingUntil && now >= v.healingUntil) {
          v.shield = e.maxShield;
          v.healingUntil = 0;
        }
        const alive = !v.respawnAt;
        const isHealing = alive && v.healingUntil > now;

        const speedNow = isHealing ? e.speed * 0.25 : e.speed;
        const wave = Math.sin(t * speedNow + e.phase);
        const vel = Math.cos(t * speedNow + e.phase) * speedNow;
        const x = (e.baseX + wave * e.rangeX) * width + ox;
        const crouchOffset = isHealing ? 11 * e.scale : 0;
        const bob = isHealing ? 0 : Math.abs(Math.sin(t * e.speed * 4.5 + e.phase)) * 3.5 * e.scale;
        const y = e.baseY * height + oy - bob;
        const bodyH = 74 * e.scale - crouchOffset;
        const bodyW = 30 * e.scale;
        const headX = x;
        const headY = y - bodyH * 0.86;
        const neckY = y - bodyH * 0.77;
        const chestY = y - bodyH * 0.58;
        // Gemini Auto-Bone AI: snap to HEAD when shield cracked/low, CHEST when full Evo strafing!
        const aiBoneChoice = settings.aiAutoBone
          ? v.shield <= 40 || isHealing
            ? 'HEAD'
            : 'CHEST'
          : settings.bonePriority.toUpperCase();
        const targetY = settings.aiAutoBone
          ? aiBoneChoice === 'HEAD'
            ? headY
            : chestY
          : settings.bonePriority === 'head'
            ? headY
            : settings.bonePriority === 'neck'
              ? neckY
              : settings.bonePriority === 'chest'
                ? chestY
                : (headY + chestY) * 0.5;

        const occluded = e.occludedPhase && wave < -0.25;
        const leadX = headX + vel * (20 * e.scale) * weapon.leadMult;
        const dropY = settings.aimDropArc ? weapon.dropPx * (e.distance / 110) : 0;
        const aimX = settings.aimLeadDot ? leadX : headX;
        const aimY = targetY - dropY;
        const distToRaw = Math.hypot(aimX - rawCrosshairX, aimY - rawCrosshairY);

        // Apex priority: optionally prioritize enemies caught popping a Shield Battery!
        const priorityBonus = settings.triggers.prioritizeHealing && isHealing ? 0.55 : 1.0;
        const score = distToRaw * priorityBonus;

        if (alive && settings.aimEnabled && distToRaw < fovRadiusPx && score < bestScore) {
          bestScore = score;
          lockedTarget = {
            id: e.id,
            name: e.name,
            shortName: e.shortName,
            distance: e.distance,
            x: aimX,
            y: aimY,
            headX,
            headY,
            chestY,
            leadX,
            dropY,
            isHealing,
            isDecoy: false,
            aiBoneChoice,
          };
        }

        return {
          ...e,
          alive,
          isHealing,
          healLeft: isHealing ? (v.healingUntil - now) / 1000 : 0,
          occluded,
          shieldVal: v.shield,
          shieldPct: v.shield / e.maxShield,
          hpPct: v.hp / 100,
          x,
          y,
          vel,
          bodyH,
          bodyW,
          headX,
          headY,
          chestY,
          targetY,
          leadX,
          aimX,
          aimY,
          dropY,
          aiBoneChoice,
        };
      });

      // If Mirage Decoy Spam Filter is OFF, aimbot can hilariously lock onto the Mirage Decoy!
      if (!settings.triggers.ignoreMirageDecoys && settings.aimEnabled) {
        const dDist = Math.hypot(decoyX - rawCrosshairX, decoyHeadY - rawCrosshairY);
        if (dDist < fovRadiusPx && dDist < bestScore) {
          lockedTarget = {
            id: 'decoy',
            name: 'Mirage_Decoy',
            shortName: 'Mirage (Decoy!)',
            distance: 54,
            x: decoyX,
            y: decoyHeadY,
            headX: decoyX,
            headY: decoyHeadY,
            chestY: decoyY - 40,
            leadX: decoyX + 10,
            dropY: 0,
            isHealing: false,
            isDecoy: true,
          };
        }
      }

      // Magnetic Aim-Assist + 120Hz Jitter Aim!
      const smoothRate = 1 - (settings.smoothing / 100) * 0.87;
      const desiredX =
        lockedTarget && !settings.silentRedirect ? lockedTarget.x : rawCrosshairX;
      const desiredY =
        lockedTarget && !settings.silentRedirect ? lockedTarget.y : rawCrosshairY;

      combat.assistX += (desiredX - combat.assistX) * (lockedTarget ? smoothRate : 0.34);
      combat.assistY += (desiredY - combat.assistY) * (lockedTarget ? smoothRate : 0.34);

      const gunX = width * 0.78 + (mx - 0.5) * 32;
      const gunY = height * 0.88 + (my - 0.5) * 18 + Math.sin(t * 2.1) * 3 + combat.flash * 9;
      const barrelTipX = gunX - 165;
      const barrelTipY = gunY - 40;

      // Report live lock telemetry to Apple Dynamic Island (only when target changes!)
      const tKey = lockedTarget ? `${lockedTarget.shortName}:${lockedTarget.distance}` : '';
      if (tKey !== lastTelemetryKeyRef.current) {
        lastTelemetryKeyRef.current = tKey;
        if (telemetryCallbackRef.current) {
          telemetryCallbackRef.current(
            lockedTarget
              ? { lockedName: lockedTarget.shortName, lockedDist: lockedTarget.distance }
              : { lockedName: null, lockedDist: 0 }
          );
        }
      }

      // Firing / Triggerbot with trigger delay
      const autoFireActive =
        settings.aimEnabled &&
        settings.autoTriggerbot &&
        lockedTarget &&
        !overlayVisRef.current;

      const fireCooldown = Math.max(weapon.fireRateMs, settings.triggerDelayMs || 0);

      if ((mouseRef.current.down || autoFireActive) && now - lastFireTime > fireCooldown) {
        lastFireTime = now;
        const stab = settings.recoilEnabled
          ? Math.min(1, settings.recoilStrength / 100 + (settings.jitterAim ? 0.1 : 0))
          : 0;
        const climb = (1 - stab) * 14 + 1.1;
        const sway = (1 - stab) * (Math.random() - 0.5) * 10;
        combat.kickY = Math.min(combat.kickY + climb, 95);
        combat.kickX += sway;
        combat.flash = 1;

        const fireHitTarget = Boolean(lockedTarget);
        const isHeadshot = fireHitTarget && Math.random() * 100 < settings.headshotBias;
        const impactX = fireHitTarget
          ? isHeadshot
            ? lockedTarget.headX
            : lockedTarget.headX
          : combat.assistX + combat.kickX * 0.35;
        const impactY = fireHitTarget
          ? isHeadshot
            ? lockedTarget.headY
            : lockedTarget.chestY
          : combat.assistY - combat.kickY * 0.45;

        combat.shots.push({ x: impactX, y: impactY, born: now });

        if (settings.aimTracers) {
          combat.tracers.push({
            sx: barrelTipX,
            sy: barrelTipY,
            ex: impactX,
            ey: impactY,
            curved: Boolean(settings.silentRedirect && fireHitTarget) || settings.aimDropArc,
            arcLift: settings.silentRedirect ? 65 : weapon.dropPx * 1.4,
            ammoColor: weapon.ammoColor,
            isHeadshot,
            born: now,
          });
        }

        if (fireHitTarget) {
          if (lockedTarget.isDecoy) {
            combat.popups.push({
              x: decoyX,
              y: decoyHeadY - 14,
              text: 'Bamboozled! (Enable Spam Filter)',
              color: '#5F6368',
              born: now,
            });
          } else {
            const v = combat.vitals[lockedTarget.id];
            const dmg = isHeadshot ? weapon.headDmg : weapon.bodyDmg;
            const hadShield = v.shield > 0;
            combat.damage += dmg;
            combat.hitMarker = 1;
            combat.hitCrit = isHeadshot;

            if (v.shield > 0) {
              const overflow = Math.max(0, dmg - v.shield);
              v.shield = Math.max(0, v.shield - dmg);
              if (overflow > 0) v.hp = Math.max(0, v.hp - overflow);
            } else {
              v.hp = Math.max(0, v.hp - dmg);
            }

            // Cracked enemy immediately tries to pop a 5s Shield Battery!
            if (hadShield && v.shield === 0 && v.hp > 0) {
              v.healingUntil = now + 5000;
            }

            if (settings.aimDamagePills) {
              if (hadShield && v.shield === 0) {
                combat.popups.push({
                  x: lockedTarget.headX,
                  y: lockedTarget.headY - 16,
                  text: 'Evo Cracked! Popping Batt...',
                  color: '#A142F4',
                  born: now,
                });
              } else {
                combat.popups.push({
                  x: impactX + (Math.random() - 0.5) * 24,
                  y: impactY - 10,
                  text: isHeadshot ? `+${dmg} Head` : `+${dmg}`,
                  color: isHeadshot ? '#FBBC04' : weapon.ammoColor,
                  born: now,
                });
              }
            }

            if (v.hp <= 0) {
              v.respawnAt = now + 2600;
              v.healingUntil = 0;
              combat.kills += 1;
              combat.rp += 25;
              combat.lastElim = lockedTarget.shortName;
              if (knockCallbackRef.current) {
                knockCallbackRef.current(lockedTarget.shortName);
              }
              if (settings.aimDamagePills) {
                combat.popups.push({
                  x: lockedTarget.headX,
                  y: lockedTarget.headY - 30,
                  text: `KNOCKED · +40 RP · +1 KP`,
                  color: '#4ADE80',
                  born: now,
                });
              }
            }
          }
        }
      }

      combat.kickY *= 0.89;
      combat.kickX *= 0.86;
      combat.flash *= 0.72;
      combat.hitMarker *= 0.82;
      combat.shots = combat.shots.filter((s) => now - s.born < 1100);
      combat.tracers = combat.tracers.filter((tr) => now - tr.born < 300);
      combat.popups = combat.popups.filter((p) => now - p.born < 1100);

      // ------------------------------------------------------------
      // 4. DRAW MIRAGE DECOY (WITH GOOGLE SPAM FILTER TAG!)
      // ------------------------------------------------------------
      ctx.save();
      ctx.globalAlpha = 0.62;
      ctx.fillStyle = '#384152';
      drawRoundRect(ctx, decoyX - 10, decoyY - 48, 20, 26, 5);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(decoyX, decoyHeadY, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#8AB4F8';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([2, 2]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      if (settings.espEnabled && settings.espCards) {
        const dTxt = settings.triggers.ignoreMirageDecoys
          ? '✦ LENS: 99.4% MIRAGE DECOY (SKIPPED)'
          : 'Mirage Decoy (AI Filter OFF!)';
        ctx.save();
        ctx.font = '600 9.5px "Roboto Mono", monospace';
        const dtw = ctx.measureText(dTxt).width + 16;
        ctx.fillStyle = settings.triggers.ignoreMirageDecoys
          ? 'rgba(13, 18, 28, 0.9)'
          : 'rgba(234, 67, 53, 0.92)';
        drawRoundRect(ctx, decoyX - dtw / 2, decoyHeadY - 26, dtw, 18, 999);
        ctx.fill();
        ctx.strokeStyle = settings.triggers.ignoreMirageDecoys ? '#8AB4F8' : '#FCA5A5';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = settings.triggers.ignoreMirageDecoys ? '#A8C7FA' : '#FFFFFF';
        ctx.fillText(dTxt, decoyX - dtw / 2 + 8, decoyHeadY - 13.5);
        ctx.restore();
      }

      // ------------------------------------------------------------
      // 5. DRAW APEX ENEMIES, EVO/GEMINI CHAMS, NEURAL SPLINES & THREAT AI
      // ------------------------------------------------------------
      enemyStates.forEach((e) => {
        if (!e.alive) return;
        const evoColor = evoMap[e.evoTier];
        const inRange = e.distance <= settings.maxDistance;
        const isLockedEnemy = lockedTarget && lockedTarget.id === e.id;

        // Apex Legend Chams Shader (Evo Tier / Gemini Neural / Bloodhound Red / Seer Heartbeat)
        ctx.save();
        if (settings.espEnabled && settings.espLegendGlow && inRange) {
          const glowCol =
            settings.glowStyle === 'gemini'
              ? isLockedEnemy
                ? '#DA292A'
                : '#4285F4'
              : settings.glowStyle === 'bloodhound'
                ? '#DA292A'
                : settings.glowStyle === 'seer'
                  ? '#00E5FF'
                  : e.shieldPct > 0
                    ? evoColor
                    : '#EA4335';
          const aura = ctx.createRadialGradient(
            e.x,
            e.y - e.bodyH * 0.5,
            4,
            e.x,
            e.y - e.bodyH * 0.5,
            34 * e.scale
          );
          aura.addColorStop(0, `${glowCol}5C`);
          aura.addColorStop(1, `${glowCol}00`);
          ctx.fillStyle = aura;
          ctx.beginPath();
          ctx.arc(e.x, e.y - e.bodyH * 0.5, 34 * e.scale, 0, Math.PI * 2);
          ctx.fill();

          if (settings.glowStyle === 'seer') {
            const pR = 8 + ((t * 26 + e.phase * 10) % 24);
            ctx.strokeStyle = `rgba(0, 229, 255, ${1 - ((t * 26 + e.phase * 10) % 24) / 24})`;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.arc(e.x, e.chestY, pR, 0, Math.PI * 2);
            ctx.stroke();
          }
        }

        // Shield Battery glowing cyan aura while healing!
        if (e.isHealing) {
          const hGlow = ctx.createRadialGradient(e.x, e.y - e.bodyH * 0.5, 5, e.x, e.y - e.bodyH * 0.5, 28 * e.scale);
          hGlow.addColorStop(0, 'rgba(66, 133, 244, 0.52)');
          hGlow.addColorStop(1, 'rgba(66, 133, 244, 0)');
          ctx.fillStyle = hGlow;
          ctx.beginPath();
          ctx.arc(e.x, e.y - e.bodyH * 0.5, 28 * e.scale, 0, Math.PI * 2);
          ctx.fill();
        }

        // Ground shadow
        const stride = e.isHealing ? 0 : Math.sin(t * e.speed * 5 + e.phase) * 7 * e.scale;
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.beginPath();
        ctx.ellipse(e.x, e.y + 2, e.bodyW * 0.55, 5 * e.scale, 0, 0, Math.PI * 2);
        ctx.fill();

        // Legs
        ctx.strokeStyle = '#1B1F2E';
        ctx.lineWidth = 5.5 * e.scale;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(e.x - 4 * e.scale, e.y - e.bodyH * 0.4);
        ctx.lineTo(e.x - 6 * e.scale + stride, e.y);
        ctx.moveTo(e.x + 4 * e.scale, e.y - e.bodyH * 0.4);
        ctx.lineTo(e.x + 6 * e.scale - stride, e.y);
        ctx.stroke();

        // Torso with Chams rim outline
        ctx.fillStyle = '#222738';
        drawRoundRect(
          ctx,
          e.x - e.bodyW * 0.42,
          e.y - e.bodyH * 0.74,
          e.bodyW * 0.84,
          e.bodyH * 0.38,
          6 * e.scale
        );
        ctx.fill();
        if (settings.espEnabled && settings.espLegendGlow) {
          ctx.strokeStyle =
            settings.glowStyle === 'seer'
              ? '#00E5FF'
              : settings.glowStyle === 'vischeck'
                ? e.occluded
                  ? '#FBBC04'
                  : '#34A853'
                : e.shieldPct > 0
                  ? evoColor
                  : '#EA4335';
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }

        ctx.fillStyle = e.shieldPct > 0 ? evoColor : '#EA4335';
        ctx.fillRect(e.x - e.bodyW * 0.26, e.y - e.bodyH * 0.64, e.bodyW * 0.52, 3.5 * e.scale);

        // Head
        ctx.fillStyle = '#1E2333';
        ctx.beginPath();
        ctx.arc(e.headX, e.headY, 8 * e.scale, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = isLockedEnemy ? '#FBBC04' : '#8AB4F8';
        ctx.fillRect(e.headX - 4 * e.scale, e.headY - 2 * e.scale, 8 * e.scale, 2.5 * e.scale);
        ctx.restore();

        // Apex Ballistic Lead + Gravity Drop Point
        if (settings.aimEnabled && (settings.aimLeadDot || settings.aimDropArc) && inRange) {
          ctx.save();
          if (settings.aimDropArc && e.dropY > 1) {
            ctx.strokeStyle = 'rgba(138, 180, 248, 0.8)';
            ctx.lineWidth = 1.4;
            ctx.setLineDash([3, 2]);
            ctx.beginPath();
            ctx.moveTo(e.aimX, e.aimY);
            ctx.quadraticCurveTo(e.aimX, e.targetY - e.dropY * 0.3, e.leadX, e.targetY);
            ctx.stroke();
            ctx.setLineDash([]);
          }
          if (settings.aimLeadDot) {
            ctx.strokeStyle = 'rgba(251, 188, 4, 0.72)';
            ctx.lineWidth = 1.3;
            ctx.setLineDash([3, 3]);
            ctx.beginPath();
            ctx.moveTo(e.headX, e.targetY);
            ctx.lineTo(e.leadX, e.targetY);
            ctx.stroke();
            ctx.setLineDash([]);
          }

          ctx.fillStyle = '#FBBC04';
          ctx.beginPath();
          ctx.arc(e.aimX, e.aimY, isLockedEnemy ? 5 : 3.6, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1.3;
          ctx.stroke();

          if (isLockedEnemy) {
            ctx.font = '600 9.5px "Roboto Mono", monospace';
            const lbl = settings.aimDropArc
              ? `Drop +${(e.dropY * 0.03).toFixed(2)}m`
              : '+0.14s Lead';
            const lw = ctx.measureText(lbl).width + 10;
            ctx.fillStyle = 'rgba(20, 22, 30, 0.9)';
            drawRoundRect(ctx, e.aimX - lw / 2, e.aimY - 22, lw, 16, 999);
            ctx.fill();
            ctx.fillStyle = '#FDD663';
            ctx.fillText(lbl, e.aimX - lw / 2 + 5, e.aimY - 11);
          }
          ctx.restore();
        }

        // ✦ GEMINI NEURAL PATH PREDICTION SPLINE (+0.25s, +0.50s, +0.75s)
        if (settings.aiPathPredict && inRange) {
          ctx.save();
          const dir = e.vel >= 0 ? 1 : -1;
          const span = (48 + Math.abs(e.vel) * 32) * dir;
          const p0x = e.headX;
          const p0y = e.chestY;
          const p1x = p0x + span * 0.45;
          const p1y = p0y - 12;
          const p2x = p0x + span;
          const p2y = p0y + Math.sin(t * 2 + e.phase) * 8;

          const spGrad = ctx.createLinearGradient(p0x, p0y, p2x, p2y);
          spGrad.addColorStop(0, '#4285F4');
          spGrad.addColorStop(0.55, '#8AB4F8');
          spGrad.addColorStop(1, '#FF4DA6');
          ctx.strokeStyle = spGrad;
          ctx.lineWidth = isLockedEnemy ? 2.4 : 1.7;
          ctx.beginPath();
          ctx.moveTo(p0x, p0y);
          ctx.quadraticCurveTo(p1x, p1y, p2x, p2y);
          ctx.stroke();

          // 3 predicted neural time-step nodes
          [0.35, 0.68, 1.0].forEach((u, idx) => {
            const inv = 1 - u;
            const nx = inv * inv * p0x + 2 * inv * u * p1x + u * u * p2x;
            const ny = inv * inv * p0y + 2 * inv * u * p1y + u * u * p2y;
            ctx.fillStyle = idx === 2 ? '#FF4DA6' : '#8AB4F8';
            ctx.beginPath();
            ctx.arc(nx, ny, idx === 2 ? 3.8 : 2.6, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#FFFFFF';
            ctx.lineWidth = 1;
            ctx.stroke();
          });

          if (isLockedEnemy) {
            const predLbl = '✦ 94% STRAFE PREDICT';
            ctx.font = '700 8.5px "Roboto Mono", monospace';
            const pw = ctx.measureText(predLbl).width + 10;
            ctx.fillStyle = 'rgba(11, 15, 24, 0.9)';
            drawRoundRect(ctx, p2x - pw / 2, p2y - 20, pw, 15, 999);
            ctx.fill();
            ctx.fillStyle = '#A8C7FA';
            ctx.fillText(predLbl, p2x - pw / 2 + 5, p2y - 9.5);
          }
          ctx.restore();
        }

        // ✦ GEMINI THREAT & APEX KP PRIORITY PILL
        if (settings.espEnabled && settings.aiThreatScore && inRange) {
          ctx.save();
          const threatPct = e.id === 'wraith' ? 96 : e.id === 'horizon' ? 91 : 78;
          const kpTag = e.id === 'wraith' ? 'ULT READY' : e.id === 'horizon' ? 'ULT 96%' : 'BATT 2.4S';
          const tBadge = `✦ ${threatPct}% THREAT · ${kpTag}`;
          ctx.font = '700 8.5px "Roboto Mono", monospace';
          const tw = ctx.measureText(tBadge).width + 12;
          const tx = e.headX - tw / 2;
          const ty = e.headY - 40;
          ctx.fillStyle = 'rgba(9, 12, 20, 0.9)';
          drawRoundRect(ctx, tx, ty, tw, 15, 999);
          ctx.fill();
          ctx.strokeStyle = threatPct >= 90 ? '#DA292A' : '#8AB4F8';
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.fillStyle = threatPct >= 90 ? '#FFB800' : '#A8C7FA';
          ctx.fillText(tBadge, tx + 6, ty + 10.5);
          ctx.restore();
        }

        if (!settings.espEnabled || !inRange) return;

        // Google Maps dotted enemy trajectory
        if (settings.espMapsPath) {
          const dir = e.vel >= 0 ? 1 : -1;
          const destX = e.x + dir * (66 + Math.abs(e.vel) * 30);
          const destY = e.y - 6;

          ctx.save();
          const dots = 7;
          for (let d = 1; d <= dots; d++) {
            const frac = d / (dots + 1);
            const dx = e.x + (destX - e.x) * frac;
            const dy = e.y - 4 + Math.sin(frac * Math.PI) * -6;
            ctx.fillStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.arc(dx, dy, 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#4285F4';
            ctx.beginPath();
            ctx.arc(dx, dy, 2.5, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.fillStyle = '#EA4335';
          ctx.beginPath();
          ctx.arc(destX, destY - 7, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(destX, destY - 7, 2, 0, Math.PI * 2);
          ctx.fill();

          ctx.font = '600 10px "Plus Jakarta Sans", sans-serif';
          const etaW = ctx.measureText(e.eta).width + 16;
          const etaX = destX - etaW / 2;
          const etaY = destY + 4;
          ctx.fillStyle = isDarkCard ? 'rgba(30,31,32,0.92)' : 'rgba(255,255,255,0.95)';
          ctx.shadowColor = 'rgba(0,0,0,0.22)';
          ctx.shadowBlur = 6;
          drawRoundRect(ctx, etaX, etaY, etaW, 19, 999);
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.fillStyle = isDarkCard ? '#A8C7FA' : '#0B57D0';
          ctx.fillText(e.eta, etaX + 8, etaY + 13);
          ctx.restore();
        }

        // Clean Material skeleton wireframe
        if (settings.espSkeleton) {
          ctx.save();
          ctx.strokeStyle = settings.wcagContrast ? '#FFF176' : 'rgba(168, 199, 250, 0.9)';
          ctx.lineWidth = 2;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(e.headX, e.headY);
          ctx.lineTo(e.x, e.y - e.bodyH * 0.42);
          ctx.moveTo(e.x - 12 * e.scale, e.y - e.bodyH * 0.66);
          ctx.lineTo(e.x + 12 * e.scale, e.y - e.bodyH * 0.66);
          ctx.moveTo(e.x, e.y - e.bodyH * 0.42);
          ctx.lineTo(e.x - 7 * e.scale, e.y);
          ctx.moveTo(e.x, e.y - e.bodyH * 0.42);
          ctx.lineTo(e.x + 7 * e.scale, e.y);
          ctx.stroke();
          ctx.restore();
        }

        // Material Design 3 Enemy Card + Exact Segmented Evo Bars + Ability Chip + Healing Ring!
        if (settings.espCards) {
          const boxW = e.bodyW * 1.75;
          const boxH = e.bodyH * 1.18;
          const bx = e.x - boxW / 2;
          const by = e.y - boxH + 6;

          ctx.save();
          const strokeColor = settings.wcagContrast
            ? '#FFFF00'
            : isLockedEnemy
              ? '#34A853'
              : primaryAccent;
          ctx.strokeStyle = strokeColor;
          ctx.lineWidth = settings.wcagContrast || isLockedEnemy ? 2.4 : 1.75;
          ctx.fillStyle = isLockedEnemy
            ? 'rgba(52, 168, 83, 0.12)'
            : settings.wcagContrast
              ? 'rgba(255, 255, 0, 0.08)'
              : 'rgba(66, 133, 244, 0.08)';
          drawRoundRect(ctx, bx, by, boxW, boxH, 12);
          ctx.fill();
          ctx.stroke();

          const isMinimal = settings.espCardStyle === 'minimal';
          const isExpanded = settings.espCardStyle === 'expanded';
          const showAbility = !isMinimal && settings.espAbilityStatus;
          const title = isMinimal ? `${e.shortName} · ${e.distance}m` : `${e.name}`;
          ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
          const nameW = ctx.measureText(title).width;
          const cardW = Math.max(
            isMinimal ? nameW + 26 : nameW + 52,
            showAbility || isExpanded ? 166 : 118
          );
          const cardH = isMinimal
            ? settings.espShieldBars
              ? 33
              : 24
            : showAbility || isExpanded
              ? 59
              : settings.espShieldBars
                ? 44
                : 28;
          const cx = e.x - cardW / 2;
          const cy = by - cardH - 8;

          ctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
          ctx.shadowBlur = 12;
          ctx.fillStyle = isDarkCard ? 'rgba(30, 31, 32, 0.94)' : 'rgba(255, 255, 255, 0.96)';
          drawRoundRect(ctx, cx, cy, cardW, cardH, 12);
          ctx.fill();
          ctx.shadowBlur = 0;

          if (settings.wcagContrast || isLockedEnemy) {
            ctx.strokeStyle = settings.wcagContrast ? '#FFFF00' : '#34A853';
            ctx.lineWidth = 1.5;
            ctx.stroke();
          }

          ctx.fillStyle = e.shieldPct > 0 ? evoColor : '#EA4335';
          ctx.beginPath();
          ctx.arc(cx + 12, cy + 13, 4, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = isDarkCard ? '#E3E3E3' : '#1F1F1F';
          ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
          ctx.fillText(title, cx + 21, cy + 16.5);

          if (!isMinimal) {
            ctx.fillStyle = isDarkCard ? '#A8C7FA' : '#0B57D0';
            ctx.font = '500 10px "Roboto Mono", monospace';
            const dStr = `${e.distance}m`;
            const dw = ctx.measureText(dStr).width;
            ctx.fillText(dStr, cx + cardW - dw - 9, cy + 16.5);
          }

          // Exact Apex Segmented Evo Bars (2/3/4/5 shield cells!) + HP bar
          if (settings.espShieldBars) {
            const barX = cx + 10;
            const barY = cy + 23;
            const barW = cardW - 20;
            const segGap = 2.5;
            const segW = (barW - (e.evoSegments - 1) * segGap) / e.evoSegments;

            for (let s = 0; s < e.evoSegments; s++) {
              const segMin = s * 25;
              const segFill = Math.max(0, Math.min(1, (e.shieldVal - segMin) / 25));
              const sx = barX + s * (segW + segGap);
              ctx.fillStyle = isDarkCard ? '#3C4043' : '#E1E3E1';
              drawRoundRect(ctx, sx, barY, segW, 4.5, 2);
              ctx.fill();
              if (segFill > 0) {
                ctx.fillStyle = evoColor;
                drawRoundRect(ctx, sx, barY, Math.max(3, segW * segFill), 4.5, 2);
                ctx.fill();
              }
            }

            if (!isMinimal) {
              ctx.fillStyle = isDarkCard ? '#3C4043' : '#E1E3E1';
              drawRoundRect(ctx, barX, barY + 7, barW, 3.5, 999);
              ctx.fill();
              ctx.fillStyle = settings.colorblindSafe ? '#009E73' : '#34A853';
              drawRoundRect(ctx, barX, barY + 7, Math.max(4, barW * e.hpPct), 3.5, 999);
              ctx.fill();
            }
          }

          // Enemy Ability / Ult Status OR Weapon Telemetry Footer
          if (showAbility || isExpanded) {
            ctx.fillStyle = isDarkCard ? '#C4C7C5' : '#444746';
            ctx.font = '500 9.5px "Roboto", sans-serif';
            const foot = showAbility ? `${e.weapon} · ${e.ability}` : `${e.weapon} · ${e.legendClass}`;
            ctx.fillText(foot, cx + 10, cy + cardH - 7);
          }

          // SHIELD BATTERY HEALING TIMER RING ABOVE CARD! (Iconic Apex ESP!)
          if (e.isHealing && settings.espHealTimers) {
            const hTxt = `Popping Shield Batt · ${e.healLeft.toFixed(1)}s — Push!`;
            ctx.font = '600 10px "Plus Jakarta Sans", sans-serif';
            const hw = ctx.measureText(hTxt).width + 26;
            const hx = e.x - hw / 2;
            const hy = cy - 26;
            ctx.fillStyle = '#0B57D0';
            ctx.shadowColor = 'rgba(0,0,0,0.32)';
            ctx.shadowBlur = 8;
            drawRoundRect(ctx, hx, hy, hw, 21, 999);
            ctx.fill();
            ctx.shadowBlur = 0;

            // Circular M3 countdown spinner inside pill
            const progress = 1 - e.healLeft / 5;
            ctx.strokeStyle = 'rgba(255,255,255,0.3)';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(hx + 12, hy + 10.5, 5.5, 0, Math.PI * 2);
            ctx.stroke();
            ctx.strokeStyle = '#FFFFFF';
            ctx.beginPath();
            ctx.arc(hx + 12, hy + 10.5, 5.5, -Math.PI / 2, -Math.PI / 2 + progress * Math.PI * 2);
            ctx.stroke();

            ctx.fillStyle = '#FFFFFF';
            ctx.fillText(hTxt, hx + 22, hy + 14);
          }

          ctx.restore();
        }

        if (settings.espLandmarks) {
          ctx.save();
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath();
          ctx.arc(e.headX, e.targetY, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = primaryAccent;
          ctx.beginPath();
          ctx.arc(e.headX, e.targetY, 3, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      });

      // ------------------------------------------------------------
      // 6. GOOGLE MAPS SKY-NADE ARC STAR PLANNER (APEX-SPECIFIC!)
      // ------------------------------------------------------------
      if (settings.espEnabled && settings.espSkyNade) {
        const horizonTarget = enemyStates.find((e) => e.id === 'horizon' && e.alive) || enemyStates[0];
        if (horizonTarget && horizonTarget.alive) {
          const sx = width * 0.28;
          const sy = height * 0.92;
          const ex = horizonTarget.x;
          const ey = horizonTarget.y - 6;
          const apexX = (sx + ex) * 0.48;
          const apexY = Math.min(sy, ey) - height * 0.34;

          ctx.save();
          ctx.strokeStyle = 'rgba(66, 133, 244, 0.78)';
          ctx.lineWidth = 2;
          ctx.setLineDash([6, 6]);
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.quadraticCurveTo(apexX, apexY, ex, ey);
          ctx.stroke();
          ctx.setLineDash([]);

          // Animated Arc Star sliding along the sky-nade parabola
          const p = (t * 0.45) % 1;
          const inv = 1 - p;
          const ax = inv * inv * sx + 2 * inv * p * apexX + p * p * ex;
          const ay = inv * inv * sy + 2 * inv * p * apexY + p * p * ey;
          ctx.fillStyle = '#4285F4';
          ctx.beginPath();
          ctx.arc(ax, ay, 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1.6;
          ctx.stroke();

          // Landing blast circle
          ctx.strokeStyle = 'rgba(66, 133, 244, 0.65)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.ellipse(ex, ey + 2, 26, 7, 0, 0, Math.PI * 2);
          ctx.stroke();

          // Sky-Nade Google Maps label at parabola peak
          const snTxt = 'Arc Star Sky-Nade · 3.6s · 100 DMG';
          ctx.font = '600 10px "Plus Jakarta Sans", sans-serif';
          const snw = ctx.measureText(snTxt).width + 18;
          const snx = apexX - snw / 2;
          const sny = apexY + 26;
          ctx.fillStyle = isDarkCard ? 'rgba(30,31,32,0.92)' : 'rgba(255,255,255,0.95)';
          ctx.shadowColor = 'rgba(0,0,0,0.24)';
          ctx.shadowBlur = 8;
          drawRoundRect(ctx, snx, sny, snw, 20, 999);
          ctx.fill();
          ctx.shadowBlur = 0;
          ctx.fillStyle = isDarkCard ? '#A8C7FA' : '#0B57D0';
          ctx.fillText(snTxt, snx + 9, sny + 13.5);
          ctx.restore();
        }
      }

      // ------------------------------------------------------------
      // 7. OFF-SCREEN THIRD-PARTY PROXIMITY ARROWS (APEX-SPECIFIC!)
      // ------------------------------------------------------------
      if (settings.espEnabled && settings.espThirdPartyArrows) {
        const arrowR = Math.min(width, height) * 0.34;
        const angles = [
          { ang: Math.PI * 0.84 + Math.sin(t * 0.7) * 0.08, label: '3rd Party · 118m', color: '#EA4335' },
          { ang: -Math.PI * 0.14 + Math.cos(t * 0.6) * 0.06, label: 'Conduit Duo · 146m', color: '#FBBC04' },
        ];
        angles.forEach((a) => {
          const cx0 = width * 0.5 + Math.cos(a.ang) * arrowR;
          const cy0 = height * 0.5 + Math.sin(a.ang) * arrowR;
          ctx.save();
          ctx.translate(cx0, cy0);
          ctx.rotate(a.ang);
          ctx.fillStyle = a.color;
          ctx.beginPath();
          ctx.moveTo(10, 0);
          ctx.lineTo(-6, -6.5);
          ctx.lineTo(-3, 0);
          ctx.lineTo(-6, 6.5);
          ctx.closePath();
          ctx.fill();
          ctx.restore();

          ctx.save();
          ctx.font = '600 9.5px "Plus Jakarta Sans", sans-serif';
          const tw = ctx.measureText(a.label).width + 14;
          const px = cx0 - tw / 2;
          const py = cy0 + 11;
          ctx.fillStyle = isDarkCard ? 'rgba(30,31,32,0.9)' : 'rgba(255,255,255,0.93)';
          drawRoundRect(ctx, px, py, tw, 17, 999);
          ctx.fill();
          ctx.fillStyle = a.color === '#FBBC04' ? '#B06000' : a.color;
          ctx.fillText(a.label, px + 7, py + 11.5);
          ctx.restore();
        });
      }

      // ------------------------------------------------------------
      // 7B. APEX RING 3 AI ROTATION FLOOR LANE
      // ------------------------------------------------------------
      if (settings.espEnabled && settings.ringRoutePath) {
        const laneTarget = lockedTarget
          ? enemyStates.find((e) => e.id === lockedTarget.id) || enemyStates[1]
          : enemyStates.find((e) => e.alive);
        if (laneTarget) {
          ctx.save();
          const startX = width * 0.5;
          const startY = height * 0.99;
          const endX = laneTarget.x;
          const endY = laneTarget.y + 4;
          const midX = (startX + endX) * 0.5;
          const midY = (startY + endY) * 0.52;

          const laneGrad = ctx.createLinearGradient(startX, startY, endX, endY);
          laneGrad.addColorStop(0, `${primaryAccent}55`);
          laneGrad.addColorStop(0.65, `${rsTheme.accent2}36`);
          laneGrad.addColorStop(1, lockedTarget ? 'rgba(245, 158, 11, 0.52)' : `${primaryAccent}14`);
          ctx.fillStyle = laneGrad;
          ctx.beginPath();
          ctx.moveTo(startX - 54, startY);
          ctx.quadraticCurveTo(midX - 22, midY, endX - 9, endY);
          ctx.lineTo(endX + 9, endY);
          ctx.quadraticCurveTo(midX + 22, midY, startX + 54, startY);
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = lockedTarget ? '#F59E0B' : primaryAccent;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(startX, startY);
          ctx.quadraticCurveTo(midX, midY, endX, endY);
          ctx.stroke();
          ctx.restore();
        }
      }

      // ------------------------------------------------------------
      // 8. APEX PREDATOR RETICLE + GOOGLE LENS 4-COLOR TARGET SCANNER
      // ------------------------------------------------------------
      if (settings.aimEnabled && settings.aimFovRing) {
        ctx.save();
        const fovHex = settings.fovColor || primaryAccent;
        ctx.strokeStyle = lockedTarget && settings.predLockMarks ? '#DA292A' : fovHex;
        ctx.lineWidth = lockedTarget ? 2.1 : 1.5;
        ctx.beginPath();
        ctx.arc(rawCrosshairX, rawCrosshairY, fovRadiusPx, 0, Math.PI * 2);
        ctx.stroke();

        // Corner crosshair brackets on Apex FOV ring
        ctx.strokeStyle = lockedTarget ? '#FFB800' : `${fovHex}CC`;
        ctx.lineWidth = 1.6;
        for (let i = 0; i < 4; i++) {
          const ang = (i * Math.PI) / 2;
          ctx.beginPath();
          ctx.moveTo(rawCrosshairX + Math.cos(ang) * (fovRadiusPx - 9), rawCrosshairY + Math.sin(ang) * (fovRadiusPx - 9));
          ctx.lineTo(rawCrosshairX + Math.cos(ang) * (fovRadiusPx + 3), rawCrosshairY + Math.sin(ang) * (fovRadiusPx + 3));
          ctx.stroke();
        }

        if (lockedTarget) {
          ctx.fillStyle = settings.predLockMarks ? 'rgba(218, 41, 42, 0.07)' : `${fovHex}14`;
          ctx.fill();
        }

        const fovLabel = lockedTarget
          ? `APEX LOCK · ${lockedTarget.shortName.toUpperCase()} (${settings.fovDegrees}°)`
          : `AIM FOV ${settings.fovDegrees}° · ${weapon.name.toUpperCase()}`;
        ctx.font = '700 10px "Oswald", sans-serif';
        const flw = ctx.measureText(fovLabel).width + 16;
        ctx.fillStyle = 'rgba(8, 9, 13, 0.90)';
        ctx.fillRect(rawCrosshairX - flw / 2, rawCrosshairY + fovRadiusPx - 9, flw, 18);
        ctx.fillStyle = lockedTarget ? '#FFB800' : fovHex;
        ctx.fillRect(rawCrosshairX - flw / 2, rawCrosshairY + fovRadiusPx - 9, flw, 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(fovLabel, rawCrosshairX - flw / 2 + 8, rawCrosshairY + fovRadiusPx + 4);
        ctx.restore();
      }

      if (lockedTarget && settings.aimSnapLine) {
        ctx.save();
        ctx.strokeStyle = settings.silentRedirect ? '#A855F7' : '#FFB800';
        ctx.lineWidth = 2;
        const ctrlX = (rawCrosshairX + lockedTarget.x) * 0.5;
        const ctrlY = (rawCrosshairY + lockedTarget.y) * 0.5 - (settings.silentRedirect ? 34 : 0);
        ctx.beginPath();
        ctx.moveTo(rawCrosshairX, rawCrosshairY);
        ctx.quadraticCurveTo(ctrlX, ctrlY, lockedTarget.x, lockedTarget.y);
        ctx.stroke();
        ctx.restore();
      }

      // APEX PREDATOR LOCK DIAMOND + GOOGLE LENS 4-COLOR TARGET SCANNER!
      if (lockedTarget && (settings.predLockMarks || settings.aiLensScan || settings.aimLockHalo)) {
        ctx.save();

        // Google Lens animated 4-color circular target scanner
        if (settings.aiLensScan) {
          const lensR = 26 + Math.sin(t * 7) * 2.2;
          const gCols = ['#4285F4', '#EA4335', '#FBBC04', '#34A853'];
          ctx.lineWidth = 2.4;
          ctx.lineCap = 'round';
          gCols.forEach((col, i) => {
            const a0 = t * 2.4 + (i * Math.PI) / 2 + 0.14;
            const a1 = a0 + Math.PI / 2 - 0.34;
            ctx.strokeStyle = col;
            ctx.beginPath();
            ctx.arc(lockedTarget.x, lockedTarget.y, lensR, a0, a1);
            ctx.stroke();
          });
        }

        if (settings.predLockMarks) {
          const xSz = 8.5 + Math.sin(t * 14) * 1.1;
          ctx.strokeStyle = '#DA292A';
          ctx.shadowColor = 'rgba(218, 41, 42, 0.95)';
          ctx.shadowBlur = 12;
          ctx.lineWidth = 2.8;
          ctx.lineCap = 'square';
          ctx.beginPath();
          ctx.moveTo(lockedTarget.x - xSz, lockedTarget.y - xSz);
          ctx.lineTo(lockedTarget.x + xSz, lockedTarget.y + xSz);
          ctx.moveTo(lockedTarget.x + xSz, lockedTarget.y - xSz);
          ctx.lineTo(lockedTarget.x - xSz, lockedTarget.y + xSz);
          ctx.stroke();
          ctx.shadowBlur = 0;

          // Apex Champion Gold Lock Diamond
          ctx.strokeStyle = '#FFB800';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(lockedTarget.x, lockedTarget.y - 17);
          ctx.lineTo(lockedTarget.x + 17, lockedTarget.y);
          ctx.lineTo(lockedTarget.x, lockedTarget.y + 17);
          ctx.lineTo(lockedTarget.x - 17, lockedTarget.y);
          ctx.closePath();
          ctx.stroke();
        }

        const chosenBone = lockedTarget.aiBoneChoice || settings.bonePriority.toUpperCase();
        const badgeText = lockedTarget.isHealing
          ? `✦ AI RUSH · SHIELD BATT!`
          : settings.silentRedirect
            ? `✦ SILENT CURVE · ${weapon.name.toUpperCase()}`
            : settings.aiAutoBone
              ? `✦ AI BONE: ${chosenBone} · PRED LOCK`
              : `APEX LOCK · ${chosenBone}`;
        ctx.font = '700 10px "Oswald", sans-serif';
        const bw = ctx.measureText(badgeText).width + 18;
        const bpx = lockedTarget.x + 30 + bw > width - 12 ? lockedTarget.x - bw - 30 : lockedTarget.x + 30;
        const bpy = lockedTarget.y - 10;
        ctx.fillStyle = 'rgba(8, 10, 16, 0.92)';
        ctx.fillRect(bpx, bpy, bw, 20);
        ctx.fillStyle = settings.aiAutoBone ? '#4285F4' : '#DA292A';
        ctx.fillRect(bpx, bpy, 3, 20);
        ctx.fillStyle = '#FDE047';
        ctx.fillText(badgeText, bpx + 9, bpy + 13.5);
        ctx.restore();
      }

      // Render Bullet Tracers
      combat.tracers.forEach((tr) => {
        const alpha = 1 - (now - tr.born) / 300;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = tr.isHeadshot ? '#FDD663' : tr.ammoColor;
        ctx.lineWidth = tr.isHeadshot ? 2.6 : 2;
        ctx.beginPath();
        ctx.moveTo(tr.sx, tr.sy);
        if (tr.curved) {
          const midX = (tr.sx + tr.ex) * 0.5 - (settings.silentRedirect ? 70 : 0);
          const midY = (tr.sy + tr.ey) * 0.5 - tr.arcLift;
          ctx.quadraticCurveTo(midX, midY, tr.ex, tr.ey);
        } else {
          ctx.lineTo(tr.ex, tr.ey);
        }
        ctx.stroke();

        ctx.fillStyle = tr.isHeadshot ? '#FBBC04' : tr.ammoColor;
        ctx.beginPath();
        ctx.arc(tr.ex, tr.ey, 4.5 * alpha + 1.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      combat.shots.forEach((s) => {
        const age = (now - s.born) / 1100;
        ctx.save();
        ctx.globalAlpha = (1 - age) * 0.72;
        ctx.fillStyle = weapon.ammoColor;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // Material Damage Pills
      combat.popups.forEach((p) => {
        const age = (now - p.born) / 1100;
        const py = p.y - age * 40;
        ctx.save();
        ctx.globalAlpha = 1 - Math.pow(age, 1.8);
        ctx.font = '700 11.5px "Plus Jakarta Sans", sans-serif';
        const pw = ctx.measureText(p.text).width + 16;
        ctx.shadowColor = 'rgba(0,0,0,0.25)';
        ctx.shadowBlur = 8;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
        drawRoundRect(ctx, p.x - pw / 2, py - 11, pw, 22, 999);
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = p.color === '#FBBC04' ? '#B06000' : p.color;
        ctx.fillText(p.text, p.x - pw / 2 + 8, py + 4);
        ctx.restore();
      });

      if (lockedTarget && !settings.silentRedirect) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(rawCrosshairX, rawCrosshairY, 4.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Crosshair with subtle 120Hz Jitter Aim micro-vibration while firing
      const jx = settings.jitterAim && combat.flash > 0.1 ? Math.sin(now * 0.8) * 1.8 : 0;
      const jy = settings.jitterAim && combat.flash > 0.1 ? Math.cos(now * 0.8) * 1.2 : 0;
      const chX = combat.assistX + combat.kickX * 0.35 + jx;
      const chY = combat.assistY - combat.kickY * 0.45 + jy;
      ctx.save();
      ctx.strokeStyle = lockedTarget ? '#8AB4F8' : 'rgba(255, 255, 255, 0.92)';
      ctx.lineWidth = 1.9;
      const gap = 5 + combat.flash * 5;
      const len = 8.5;
      ctx.beginPath();
      ctx.moveTo(chX - gap - len, chY);
      ctx.lineTo(chX - gap, chY);
      ctx.moveTo(chX + gap, chY);
      ctx.lineTo(chX + gap + len, chY);
      ctx.moveTo(chX, chY - gap - len);
      ctx.lineTo(chX, chY - gap);
      ctx.moveTo(chX, chY + gap);
      ctx.lineTo(chX, chY + gap + len);
      ctx.stroke();
      ctx.fillStyle = lockedTarget ? '#34A853' : primaryAccent;
      ctx.beginPath();
      ctx.arc(chX, chY, 2.2, 0, Math.PI * 2);
      ctx.fill();

      if (combat.hitMarker > 0.1) {
        ctx.strokeStyle = combat.hitCrit
          ? `rgba(251, 188, 4, ${combat.hitMarker})`
          : `rgba(255, 255, 255, ${combat.hitMarker})`;
        ctx.lineWidth = 2.2;
        const s = 5;
        const e = 11;
        ctx.beginPath();
        ctx.moveTo(chX - e, chY - e);
        ctx.lineTo(chX - s, chY - s);
        ctx.moveTo(chX + e, chY - e);
        ctx.lineTo(chX + s, chY - s);
        ctx.moveTo(chX - e, chY + e);
        ctx.lineTo(chX - s, chY + s);
        ctx.moveTo(chX + e, chY + e);
        ctx.lineTo(chX + s, chY + s);
        ctx.stroke();
      }

      if (combat.flash > 0.15) {
        ctx.font = '600 10.5px "Plus Jakarta Sans", sans-serif';
        const statusTxt =
          settings.silentRedirect && lockedTarget
            ? 'Trajectory Auto-Corrected'
            : settings.jitterAim && settings.recoilEnabled
              ? `120Hz Jitter · Recoil Smoothed`
              : settings.recoilEnabled
                ? `Stabilized (${settings.recoilStrength}%)`
                : 'Unassisted Recoil';
        const stw = ctx.measureText(statusTxt).width + 16;
        ctx.fillStyle =
          settings.silentRedirect && lockedTarget
            ? 'rgba(147, 52, 230, 0.92)'
            : settings.recoilEnabled
              ? 'rgba(20, 108, 46, 0.9)'
              : 'rgba(179, 38, 30, 0.88)';
        drawRoundRect(ctx, chX + 18, chY - 11, stw, 22, 999);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(statusTxt, chX + 26, chY + 3.5);
      }
      ctx.restore();

      // ------------------------------------------------------------
      // 9. GTA V / VICE CITY RECTANGULAR GPS RADAR (BOTTOM-LEFT ABOVE HP/EVO BARS!)
      // ------------------------------------------------------------
      if (settings.espEnabled && settings.espMapsRadar) {
        const rw = 220;
        const rh = 122;
        const rx = 16;
        const ry = Math.max(66, height - rh - 54);
        ctx.save();
        ctx.shadowColor = 'rgba(0,0,0,0.6)';
        ctx.shadowBlur = 14;
        ctx.fillStyle = '#0d1117';
        ctx.fillRect(rx, ry, rw, rh);
        ctx.shadowBlur = 0;

        // Clip inside crisp GTA V rectangular radar frame
        ctx.beginPath();
        ctx.rect(rx, ry, rw, rh);
        ctx.clip();

        // Dark tactical Los Santos / World's Edge base map
        ctx.fillStyle = '#151c24';
        ctx.fillRect(rx, ry, rw, rh);

        // Stylized World's Edge buildings / blocks
        ctx.fillStyle = '#1e2834';
        ctx.fillRect(rx + 18, ry + 14, 42, 26);
        ctx.fillRect(rx + 128, ry + 18, 66, 28);
        ctx.fillRect(rx + 148, ry + 64, 52, 34);
        ctx.fillRect(rx + 14, ry + 68, 36, 32);

        // Lava fissure
        ctx.strokeStyle = '#5a231c';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(rx + 68, ry);
        ctx.quadraticCurveTo(rx + 88, ry + 62, rx + 58, ry + rh);
        ctx.stroke();

        // GTA dark-gray street grid
        ctx.strokeStyle = '#2d3948';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(rx, ry + 48);
        ctx.lineTo(rx + rw, ry + 56);
        ctx.moveTo(rx + 114, ry);
        ctx.lineTo(rx + 106, ry + rh);
        ctx.stroke();

        // Ring 3 Safe Zone dashed circle
        ctx.strokeStyle = 'rgba(255, 77, 166, 0.72)';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.arc(rx + rw * 0.56, ry + rh * 0.44, 54, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // POI labels
        ctx.fillStyle = 'rgba(203, 213, 225, 0.65)';
        ctx.font = '600 8px "Oswald", sans-serif';
        ctx.fillText('FRAGMENT EAST', rx + 130, ry + 34);
        ctx.fillText('HARVESTER', rx + 16, ry + 90);

        // Player white GTA triangle + vision cone
        const px0 = rx + rw * 0.5;
        const py0 = ry + rh * 0.72;
        const viewAngle = -Math.PI / 2 + (mx - 0.5) * 0.7;
        const cone = ctx.createRadialGradient(px0, py0, 2, px0, py0, 42);
        cone.addColorStop(0, 'rgba(255, 255, 255, 0.34)');
        cone.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = cone;
        ctx.beginPath();
        ctx.moveTo(px0, py0);
        ctx.arc(px0, py0, 42, viewAngle - 0.48, viewAngle + 0.48);
        ctx.closePath();
        ctx.fill();

        // AI Ring 3 rotation path to active locked enemy on radar
        if (lockedTarget && settings.ringRoutePath) {
          const txMap = rx + 18 + (lockedTarget.x / width) * (rw - 36);
          const tyMap = ry + 14 + (1 - lockedTarget.distance / 220) * (rh * 0.54);
          ctx.strokeStyle = '#c026d3';
          ctx.lineWidth = 3;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.beginPath();
          ctx.moveTo(px0, py0);
          ctx.lineTo(px0, ry + 52);
          ctx.lineTo(txMap, ry + 52);
          ctx.lineTo(txMap, tyMap);
          ctx.stroke();
        }

        // Player GTA arrow
        ctx.save();
        ctx.translate(px0, py0);
        ctx.rotate(viewAngle + Math.PI / 2);
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#000000';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(0, -6.5);
        ctx.lineTo(5, 5.5);
        ctx.lineTo(0, 2.8);
        ctx.lineTo(-5, 5.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();

        // Hostile blips synced to live enemy positions
        enemyStates.forEach((e) => {
          if (!e.alive) return;
          const exMap = rx + 18 + (e.x / width) * (rw - 36);
          const eyMap = ry + 14 + (1 - e.distance / 220) * (rh * 0.54);
          const isLockedBlip = lockedTarget && lockedTarget.id === e.id;
          ctx.fillStyle = '#000000';
          ctx.beginPath();
          ctx.arc(exMap, eyMap, isLockedBlip ? 5.2 : 4.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = isLockedBlip ? '#FFB800' : '#EF4444';
          ctx.beginPath();
          ctx.arc(exMap, eyMap, isLockedBlip ? 3.8 : 2.9, 0, Math.PI * 2);
          ctx.fill();
        });

        // GTA V North compass badge
        ctx.fillStyle = '#000000';
        ctx.fillRect(rx + rw * 0.5 - 7, ry + 2, 14, 12);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 9px "Oswald", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('N', rx + rw * 0.5, ry + 11);
        ctx.textAlign = 'left';

        // Bottom black Rockstar location bar
        ctx.fillStyle = 'rgba(0, 0, 0, 0.82)';
        ctx.fillRect(rx, ry + rh - 18, rw, 18);
        ctx.fillStyle = '#FFB800';
        ctx.font = '600 9px "Oswald", sans-serif';
        ctx.fillText('WORLD\'S EDGE · RING 3 (0:42)', rx + 8, ry + rh - 5.5);
        ctx.restore();

        // Crisp GTA V 2px solid black border around radar
        ctx.strokeStyle = 'rgba(0,0,0,0.92)';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(rx, ry, rw, rh);
      }

      // ------------------------------------------------------------
      // 10. FIRST-PERSON WEAPON SILHOUETTE
      // ------------------------------------------------------------
      ctx.save();
      ctx.translate(gunX, gunY);
      ctx.rotate(-0.18 - combat.flash * 0.04);

      if (combat.flash > 0.35) {
        const mf = ctx.createRadialGradient(-165, -44, 4, -165, -44, 42);
        mf.addColorStop(0, 'rgba(255, 248, 214, 0.95)');
        mf.addColorStop(0.5, 'rgba(255, 165, 64, 0.55)');
        mf.addColorStop(1, 'rgba(255, 165, 64, 0)');
        ctx.fillStyle = mf;
        ctx.beginPath();
        ctx.arc(-165, -44, 42, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = '#1E212B';
      drawRoundRect(ctx, -145, -52, 230, 44, 10);
      ctx.fill();
      ctx.fillStyle = '#2F3444';
      drawRoundRect(ctx, -95, -66, 118, 16, 5);
      ctx.fill();
      ctx.fillStyle = weapon.ammoColor;
      ctx.fillRect(-20, -42, 28, 7);
      ctx.fillStyle = '#14161D';
      ctx.fillRect(-176, -42, 34, 14);
      ctx.fillStyle = '#282C3A';
      ctx.fillRect(42, -14, 70, 56);
      ctx.restore();

      // ------------------------------------------------------------
      // 11. GTA V RADAR ALIGNMENT: Keep bottom-left clean for HTML GTA V HUD
      // ------------------------------------------------------------
      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onWinMouseMove);
    };
  }, [settings]);

  const activeWeaponObj = WEAPON_MAP[settings.weaponProfile] || WEAPON_MAP['Flatline'];
  const activeCoach = APEX_COACH_FEED[coachIdx] || APEX_COACH_FEED[0];

  return (
    <div className="apex-viewport">
      <canvas
        ref={canvasRef}
        className="apex-canvas"
        onMouseDown={() => {
          mouseRef.current.down = true;
        }}
        onMouseUp={() => {
          mouseRef.current.down = false;
        }}
        onMouseLeave={() => {
          mouseRef.current.down = false;
        }}
        title="Move cursor for Gemini Apex Aimbot · Click & hold to beam · Press G for Gemini AI · TAB for Loadout Wheel"
      />

      {settings.aimEnabled && settings.thermalScopeTint && <div className="deadeye-vignette" />}

      {/* Bottom-Left Apex Legends Evo Shield / HP / Ult HUD (Flush below Ring 3 Minimap!) */}
      <div className="gv-gta-hud">
        <div className="gv-gta-bars">
          <div className="gv-bar-track"><div className="gv-bar-hp" /></div>
          <div className="gv-bar-track"><div className="gv-bar-evo" /></div>
          <div className="gv-bar-track"><div className="gv-bar-de" /></div>
        </div>
        <div className="gv-gta-meta">
          <span>WRAITH · EVO LVL 3</span>
          <span style={{ color: '#8ab4f8' }}>✦ GEMINI ONLINE</span>
        </div>
      </div>

      {/* Equipped Apex Weapon + Hop-Up + Gemini Recoil Tensor Readout */}
      <div className="gv-weapon-hud">
        <div className="gv-weapon-name">{activeWeaponObj.name.toUpperCase()}</div>
        <div className="gv-weapon-sub">
          {activeWeaponObj.mag} · {activeWeaponObj.hopup.toUpperCase()} · ✦ {activeWeaponObj.aiConf}
        </div>
      </div>

      {/* Live Gemini × Apex Tactical Callout Feed */}
      {settings.aiCoachFeed && (
        <div className="gv-coach-feed">
          <span
            className={`gv-coach-tag ${activeCoach.speaker === 'GEMINI AI' ? 'gemini' : 'lester'}`}
          >
            {activeCoach.speaker === 'GEMINI AI' ? '✦ GEMINI AI' : activeCoach.speaker}
          </span>
          <span className="gv-coach-text">{activeCoach.text}</span>
        </div>
      )}

      {/* Spectator Watchdog & OBS Stream-Proof Banners */}
      {settings.espEnabled && settings.spectatorWatchdog && (
        <div className="gv-spectator-feed">
          <M3Icon name="visibility" style={{ fontSize: 13, marginRight: 5, color: '#ea4335' }} />
          2 APEX SPECTATORS WATCHING · PRESS P FOR STREAM MASK
        </div>
      )}

      {settings.streamProofMask && (
        <div className="gv-offradar-banner">
          ✦ OBS / DISCORD STREAM-PROOF MASK ACTIVE
        </div>
      )}
    </div>
  );
}
