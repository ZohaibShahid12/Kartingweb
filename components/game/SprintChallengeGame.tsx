"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { saveGameScore } from "@/lib/gameStorage";
import { addGameResultToTournament, getCurrentTournament } from "@/lib/tournamentStorage";
import { GameBadge, GameDuration, GameScore } from "@/lib/types";
import GameLeaderboard from "./GameLeaderboard";

type RunState = "intro" | "running" | "paused" | "finished";
type ItemKind = "coin" | "boost" | "barrier" | "cone";
type TrackId = "velocity" | "nightline" | "apex";
type DifficultyId = "easy" | "medium" | "hard";
type LapCount = 1 | 3 | 5;
type RivalCount = 1 | 2 | 3 | 4;
type TrackItem = { id: number; lane: number; y: number; kind: ItemKind; speedFactor: number };
type Racer = { id: string; kartNo: string; label: string; x: number; targetX: number; distance: number; baseSpeed: number; body: string; accent: string; helmet: string; main?: boolean };
type Hud = {
  timeLeft: number; speed: number; score: number; coins: number; boosts: number; collisions: number; laps: number;
  position: number; bestLapMs: number; averageSpeed: number; feed: string; boostActive: boolean; overtakes: number;
  rivalPosition: number; rivalGap: number; championshipPoints: number;
};
type FinalRace = Hud & { duration: GameDuration; modeLabel: string; trackLabel: string; difficultyLabel: string; lapTarget: LapCount; rivalCount: RivalCount };

const MODE = {
  60: { label: "60 SECOND SPRINT", scoreMultiplier: 1.28, finalBoost: false },
  90: { label: "90 SECOND FEATURE RACE", scoreMultiplier: 1, finalBoost: false },
  100: { label: "100 SECOND GRAND FINAL", scoreMultiplier: 1.12, finalBoost: true },
} as const;

const TRACKS: Record<TrackId, { label: string; sub: string; curve: number; lapDistance: number; speedBonus: number; colors: [string, string, string] }> = {
  velocity: { label: "Velocity Circuit", sub: "Fast outdoor GP sweepers", curve: .86, lapDistance: 1420, speedBonus: 4, colors: ["#050405", "#17191b", "#060606"] },
  nightline: { label: "Nightline Arena", sub: "Night-road technical bends", curve: 1.18, lapDistance: 1350, speedBonus: 0, colors: ["#030509", "#101923", "#050606"] },
  apex: { label: "Apex Foundry", sub: "Industrial hairpins and exits", curve: 1.38, lapDistance: 1280, speedBonus: -2, colors: ["#070403", "#1b1410", "#050505"] },
};

const DIFFICULTIES: Record<DifficultyId, { label: string; sub: string; rivalSpeed: number; hazardRate: number; scoreMultiplier: number; pressure: number }> = {
  easy: { label: "Easy", sub: "Balanced gaps and calm rivals", rivalSpeed: -4, hazardRate: .86, scoreMultiplier: .92, pressure: 0 },
  medium: { label: "Medium", sub: "Competitive race pace", rivalSpeed: 0, hazardRate: 1, scoreMultiplier: 1, pressure: 3 },
  hard: { label: "Hard", sub: "Late dives and close pressure", rivalSpeed: 5, hazardRate: 1.22, scoreMultiplier: 1.12, pressure: 7 },
};

const BASE_HUD: Hud = {
  timeLeft: 90, speed: 68, score: 0, coins: 0, boosts: 0, collisions: 0, laps: 1, position: 4,
  bestLapMs: 58420, averageSpeed: 68, feed: "Grid ready — choose your race format.", boostActive: false,
  overtakes: 0, rivalPosition: 2, rivalGap: 0.8, championshipPoints: 18,
};

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount;
const formatTime = (seconds: number) => `${String(Math.floor(Math.max(0, seconds) / 60)).padStart(2, "0")}:${String(Math.floor(Math.max(0, seconds) % 60)).padStart(2, "0")}`;
const formatLap = (ms: number) => `00:${(ms / 1000).toFixed(2).padStart(5, "0")}`;

const pointsForPosition = (position: number) => [0, 25, 18, 15, 12, 10, 8][Math.min(6, Math.max(1, position))] || 8;
const championshipProjection = (hud: Hud) => pointsForPosition(hud.position) + (hud.bestLapMs < 49000 ? 3 : 0) + (hud.collisions === 0 ? 2 : 0) + (hud.boosts >= 4 ? 1 : 0);

function badgeFor(finalRace: FinalRace): GameBadge {
  if (finalRace.position === 1 && finalRace.score > 10500) return "Sparkrive Champion";
  if (finalRace.overtakes >= 5) return "Overtake Specialist";
  if (finalRace.collisions === 0 && finalRace.score > 6500) return "Precision Racer";
  if (finalRace.averageSpeed > 92 || finalRace.boosts >= 5) return "Fast Lane";
  if (finalRace.collisions <= 1) return "Smooth Driver";
  return "Track Rookie";
}

function createRacers(rivalCount: RivalCount, difficulty: DifficultyId, track: TrackId): Racer[] {
  const palette: Array<Pick<Racer, "body" | "accent" | "helmet">> = [
    { body: "#f0b126", accent: "#111111", helmet: "#f9f7ef" },
    { body: "#7a63d8", accent: "#e6e6ee", helmet: "#b258e9" },
    { body: "#237ab5", accent: "#eef5ff", helmet: "#161b27" },
    { body: "#239a71", accent: "#f2d44d", helmet: "#1a2025" },
  ];
  const difficultySpeed = DIFFICULTIES[difficulty].rivalSpeed;
  const trackSpeed = TRACKS[track].speedBonus;
  return Array.from({ length: rivalCount }, (_, index) => {
    const theme = palette[index % palette.length];
    const laneSlot = rivalCount === 1 ? .5 : .18 + (index / Math.max(1, rivalCount - 1)) * .64;
    return {
      id: index === 0 ? "rival-07" : `kart-${index + 2}`,
      kartNo: index === 0 ? "07" : String(index + 2).padStart(2, "0"),
      label: index === 0 ? "RIVAL KART 07" : `KART ${String(index + 2).padStart(2, "0")}`,
      x: laneSlot,
      targetX: laneSlot,
      distance: 0,
      baseSpeed: 64 + difficultySpeed + trackSpeed + (index === 0 ? 5 : index * 1.8),
      ...theme,
      main: index === 0,
    };
  });
}

export default function SprintChallengeGame() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationRef = useRef<number | null>(null);
  const keysRef = useRef({ left: false, right: false, boost: false, accelerate: false, brake: false });
  const runRef = useRef<RunState>("intro");
  const durationRef = useRef<GameDuration>(90);
  const trackRef = useRef<TrackId>("velocity");
  const lapTargetRef = useRef<LapCount>(3);
  const difficultyRef = useRef<DifficultyId>("medium");
  const rivalCountRef = useRef<RivalCount>(4);
  const playerRef = useRef({ x: 0.5, targetX: 0.5, distance: 0, lastLapDistance: 0 });
  const racersRef = useRef<Racer[]>(createRacers(4, "medium", "velocity"));
  const itemsRef = useRef<TrackItem[]>([]);
  const lastRef = useRef(0);
  const spawnRef = useRef(0);
  const boostUntilRef = useRef(0);
  const impactUntilRef = useRef(0);
  const lastPositionRef = useRef(4);
  const hudRef = useRef<Hud>({ ...BASE_HUD });
  const [state, setState] = useState<RunState>("intro");
  const [duration, setDuration] = useState<GameDuration>(90);
  const [track, setTrack] = useState<TrackId>("velocity");
  const [lapTarget, setLapTarget] = useState<LapCount>(3);
  const [difficulty, setDifficulty] = useState<DifficultyId>("medium");
  const [rivalCount, setRivalCount] = useState<RivalCount>(4);
  const [hud, setHud] = useState<Hud>({ ...BASE_HUD });
  const [finalRace, setFinalRace] = useState<FinalRace | null>(null);
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState("");
  const [saved, setSaved] = useState(false);
  const [tournamentName, setTournamentName] = useState<string | null>(null);
  const [savedTournamentText, setSavedTournamentText] = useState("");
  const [impactActive, setImpactActive] = useState(false);

  const syncHud = useCallback(() => setHud({ ...hudRef.current }), []);

  const resetRace = useCallback((selectedDuration = durationRef.current, selectedTrack = trackRef.current, selectedLapTarget = lapTargetRef.current, selectedDifficulty = difficultyRef.current, selectedRivalCount = rivalCountRef.current) => {
    durationRef.current = selectedDuration;
    trackRef.current = selectedTrack;
    lapTargetRef.current = selectedLapTarget;
    difficultyRef.current = selectedDifficulty;
    rivalCountRef.current = selectedRivalCount;
    playerRef.current = { x: 0.5, targetX: 0.5, distance: 0, lastLapDistance: 0 };
    racersRef.current = createRacers(selectedRivalCount, selectedDifficulty, selectedTrack);
    itemsRef.current = [];
    spawnRef.current = 0;
    boostUntilRef.current = 0;
    impactUntilRef.current = 0;
    lastPositionRef.current = selectedRivalCount + 1;
    const currentTournament = getCurrentTournament();
    setTournamentName(currentTournament?.title || null);
    hudRef.current = {
      ...BASE_HUD,
      timeLeft: selectedDuration,
      laps: 1,
      position: selectedRivalCount + 1,
      rivalPosition: 1,
      bestLapMs: 58500 - Math.floor(Math.random() * 700),
      averageSpeed: 60 + TRACKS[selectedTrack].speedBonus,
      feed: currentTournament ? `Championship grid active — ${currentTournament.title}.` : `${TRACKS[selectedTrack].label} loaded — ${DIFFICULTIES[selectedDifficulty].label} race pace.`,
    };
    setFinalRace(null); setSaved(false); setName(""); setNameError(""); setSavedTournamentText(""); syncHud();
  }, [syncHud]);

  const startRace = useCallback(() => {
    resetRace(duration, track, lapTarget, difficulty, rivalCount);
    runRef.current = "running";
    setState("running");
  }, [difficulty, duration, lapTarget, resetRace, rivalCount, track]);

  const restartRace = useCallback(() => {
    resetRace(durationRef.current);
    runRef.current = "running";
    setState("running");
  }, [resetRace]);

  const pauseRace = useCallback(() => {
    if (runRef.current !== "running") return;
    runRef.current = "paused";
    setState("paused");
  }, []);

  const resumeRace = useCallback(() => {
    if (runRef.current !== "paused") return;
    runRef.current = "running";
    setState("running");
  }, []);

  useEffect(() => {
    durationRef.current = duration;
    trackRef.current = track;
    lapTargetRef.current = lapTarget;
    difficultyRef.current = difficulty;
    rivalCountRef.current = rivalCount;
    if (runRef.current === "intro") resetRace(duration, track, lapTarget, difficulty, rivalCount);
  }, [difficulty, duration, lapTarget, resetRace, rivalCount, track]);

  useEffect(() => {
    const down = (event: KeyboardEvent) => {
      if (["ArrowLeft", "a", "A"].includes(event.key)) { keysRef.current.left = true; event.preventDefault(); }
      if (["ArrowRight", "d", "D"].includes(event.key)) { keysRef.current.right = true; event.preventDefault(); }
      if (["ArrowUp", "w", "W"].includes(event.key)) { keysRef.current.accelerate = true; event.preventDefault(); }
      if (["ArrowDown", "s", "S"].includes(event.key)) { keysRef.current.brake = true; event.preventDefault(); }
      if (event.key === " ") { keysRef.current.boost = true; event.preventDefault(); }
      if (event.key === "Escape") pauseRace();
    };
    const up = (event: KeyboardEvent) => {
      if (["ArrowLeft", "a", "A"].includes(event.key)) keysRef.current.left = false;
      if (["ArrowRight", "d", "D"].includes(event.key)) keysRef.current.right = false;
      if (["ArrowUp", "w", "W"].includes(event.key)) keysRef.current.accelerate = false;
      if (["ArrowDown", "s", "S"].includes(event.key)) keysRef.current.brake = false;
      if (event.key === " ") keysRef.current.boost = false;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); };
  }, [pauseRace]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let view = { width: 0, height: 0, dpr: 1 };
    const resize = () => {
      const box = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      view = { width: Math.max(320, box.width), height: Math.max(360, box.height), dpr };
      canvas.width = view.width * dpr;
      canvas.height = view.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const kart = (x: number, y: number, scale: number, racer: Pick<Racer, "body" | "accent" | "helmet" | "kartNo">, turn = 0, isPlayer = false) => {
      const width = 46 * scale;
      const height = 78 * scale;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(turn);
      ctx.fillStyle = "rgba(0,0,0,.36)";
      ctx.beginPath(); ctx.ellipse(3 * scale, 5 * scale, width * .64, height * .52, 0, 0, Math.PI * 2); ctx.fill();
      // tyres and axle
      ctx.fillStyle = "#050505";
      [[-width * .57, -height * .29], [width * .57, -height * .29], [-width * .57, height * .26], [width * .57, height * .26]].forEach(([tx, ty]) => {
        ctx.beginPath(); ctx.roundRect(tx - width * .13, ty - height * .16, width * .26, height * .32, width * .08); ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,.15)"; ctx.lineWidth = Math.max(1, scale); ctx.stroke();
      });
      ctx.fillStyle = "#171717"; ctx.fillRect(-width * .7, height * .18, width * 1.4, height * .08);
      // rear bumper / sidepods
      ctx.fillStyle = "#0b0b0c"; ctx.beginPath(); ctx.roundRect(-width * .48, height * .29, width * .96, height * .18, width * .07); ctx.fill();
      ctx.fillStyle = racer.body; ctx.beginPath(); ctx.roundRect(-width * .49, -height * .06, width * .98, height * .45, width * .15); ctx.fill();
      ctx.fillStyle = racer.accent; ctx.fillRect(-width * .45, height * .1, width * .9, height * .07);
      // chassis and floor
      ctx.fillStyle = "#11151b"; ctx.beginPath(); ctx.roundRect(-width * .26, -height * .42, width * .52, height * .78, width * .14); ctx.fill();
      ctx.fillStyle = racer.body; ctx.beginPath(); ctx.roundRect(-width * .21, -height * .45, width * .42, height * .22, width * .1); ctx.fill();
      // driver suit + helmet
      ctx.fillStyle = "#15171b"; ctx.beginPath(); ctx.ellipse(0, -height * .08, width * .26, height * .25, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = racer.helmet; ctx.beginPath(); ctx.arc(0, -height * .25, width * .19, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.fillRect(-width * .15, -height * .27, width * .3, height * .06);
      // steering wheel
      ctx.strokeStyle = "#0a0a0a"; ctx.lineWidth = Math.max(1.5, 3 * scale); ctx.beginPath(); ctx.arc(0, -height * .01, width * .17, 0, Math.PI * 2); ctx.stroke();
      // nose + front bumper
      ctx.fillStyle = racer.body; ctx.beginPath(); ctx.roundRect(-width * .25, -height * .6, width * .5, height * .24, width * .11); ctx.fill();
      ctx.fillStyle = racer.accent; ctx.beginPath(); ctx.roundRect(-width * .14, -height * .56, width * .28, height * .11, width * .04); ctx.fill();
      ctx.fillStyle = "#111"; ctx.beginPath(); ctx.roundRect(-width * .36, -height * .67, width * .72, height * .09, width * .04); ctx.fill();
      // race number plate
      ctx.fillStyle = "#f8f7f2"; ctx.beginPath(); ctx.roundRect(-width * .17, height * .16, width * .34, height * .16, width * .03); ctx.fill();
      ctx.fillStyle = "#111"; ctx.font = `bold ${Math.max(7, 12 * scale)}px Arial`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(racer.kartNo, 0, height * .24);
      if (isPlayer) { ctx.fillStyle = "rgba(239,41,41,.8)"; ctx.beginPath(); ctx.arc(0, height * .49, width * .1, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    };

    const render = (timestamp: number) => {
      const delta = Math.min(.05, (timestamp - (lastRef.current || timestamp)) / 1000);
      lastRef.current = timestamp;
      const { width: W, height: H } = view;
      const now = timestamp;
      const hudNow = hudRef.current;
      const mode = MODE[durationRef.current];
      const trackConfig = TRACKS[trackRef.current];
      const difficultyConfig = DIFFICULTIES[difficultyRef.current];
      const boostActive = now < boostUntilRef.current;
      hudNow.boostActive = boostActive;
      const curve = (t: number) => (Math.sin(timestamp * .00023 + t * 5.6) * W * (.035 + t * .07) + Math.sin(timestamp * .00011 + t * 11) * W * .017) * trackConfig.curve;
      const roadHalf = (t: number) => lerp(W * .16, W * .49, t);
      const roadCentre = (t: number) => W * .5 + curve(t);
      const point = (lane: number, y: number) => {
        const t = clamp(y / H, 0, 1);
        const half = roadHalf(t);
        return { x: roadCentre(t) - half + lane * half * 2, y };
      };

      ctx.clearRect(0, 0, W, H);
      const backdrop = ctx.createLinearGradient(0, 0, 0, H);
      backdrop.addColorStop(0, trackConfig.colors[0]); backdrop.addColorStop(.38, trackConfig.colors[1]); backdrop.addColorStop(1, trackConfig.colors[2]);
      ctx.fillStyle = backdrop; ctx.fillRect(0, 0, W, H);

      // ambient indoor light cones
      for (let i = 0; i < 7; i++) {
        const y = ((i * H * .18 + timestamp * .2) % (H + 160)) - 80;
        const t = clamp(y / H, 0, 1);
        const c = roadCentre(t); const half = roadHalf(t);
        const glow = ctx.createRadialGradient(c, y, 0, c, y, 72 + t * 70);
        glow.addColorStop(0, "rgba(255,255,235,.13)"); glow.addColorStop(1, "rgba(255,255,235,0)");
        ctx.fillStyle = glow; ctx.fillRect(c - half, y - 75, half * 2, 150);
      }

      // asphalt path with a changing perspective curve
      ctx.beginPath();
      for (let y = 0; y <= H; y += 18) { const t = y / H; const x = roadCentre(t) - roadHalf(t); if (y === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
      for (let y = H; y >= 0; y -= 18) { const t = y / H; ctx.lineTo(roadCentre(t) + roadHalf(t), y); }
      ctx.closePath(); ctx.fillStyle = "#1a1d1e"; ctx.fill();
      // road surface texture
      ctx.save(); ctx.globalAlpha = .24;
      for (let i = 0; i < 80; i++) {
        const y = (i * 59 + timestamp * .18) % H;
        const t = y / H; const p = point((i * .179) % 1, y);
        ctx.fillStyle = i % 3 ? "#434647" : "#080909";
        ctx.fillRect(p.x, y, 1 + t * 2, 1 + t * 2);
      }
      ctx.restore();

      // kerbs and tyre barriers
      const stripeOffset = (timestamp * (boostActive ? .42 : .26)) % 74;
      for (let y = -60 + stripeOffset; y < H + 80; y += 42) {
        const t = clamp(y / H, 0, 1); const left = roadCentre(t) - roadHalf(t); const right = roadCentre(t) + roadHalf(t); const curbWidth = 10 + t * 23; const curbHeight = 8 + t * 15;
        ctx.fillStyle = Math.floor((y + stripeOffset) / 42) % 2 ? "#f4f1e9" : "#ef2929";
        ctx.fillRect(left - curbWidth - 7, y, curbWidth, curbHeight);
        ctx.fillRect(right + 7, y, curbWidth, curbHeight);
        ctx.fillStyle = "#111";
        ctx.fillRect(left - curbWidth - 15, y + curbHeight * .1, 8 + t * 12, curbHeight * .9);
        ctx.fillRect(right + curbWidth + 7, y + curbHeight * .1, 8 + t * 12, curbHeight * .9);
      }
      // lane strips
      const laneOffset = (timestamp * (boostActive ? .48 : .28)) % (H * .19);
      for (let lane = 1; lane < 4; lane++) {
        for (let y = -H * .18 + laneOffset; y < H; y += H * .19) {
          const p1 = point(lane / 4, y); const p2 = point(lane / 4, y + H * .087);
          ctx.strokeStyle = "rgba(245,245,240,.58)"; ctx.lineWidth = 1.4 + (y / H) * 2.2;
          ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
        }
      }
      // directional arrows
      for (let i = 0; i < 3; i++) {
        const y = ((i * H * .32 + timestamp * .14) % (H + 130)) - 60;
        const p = point(.5, y); const scale = .45 + clamp(y / H, 0, 1) * .65;
        ctx.fillStyle = "rgba(255,255,255,.16)";
        ctx.beginPath(); ctx.moveTo(p.x, p.y - 22 * scale); ctx.lineTo(p.x - 15 * scale, p.y + 14 * scale); ctx.lineTo(p.x + 15 * scale, p.y + 14 * scale); ctx.closePath(); ctx.fill();
      }

      if (runRef.current === "running") {
        const steering = (keysRef.current.left ? -1 : 0) + (keysRef.current.right ? 1 : 0);
        playerRef.current.targetX = clamp(playerRef.current.targetX + steering * delta * .53, .12, .88);
        playerRef.current.x += (playerRef.current.targetX - playerRef.current.x) * Math.min(1, delta * 10);
        const spaceBoost = keysRef.current.boost && now > boostUntilRef.current + 450;
        if (spaceBoost) {
          boostUntilRef.current = now + 940;
          hudNow.boosts += 1;
          hudNow.score += Math.round(100 * mode.scoreMultiplier);
          hudNow.feed = "MANUAL BOOST — attack the next sector.";
        }
        const finalRush = mode.finalBoost && hudNow.timeLeft < 20;
        const throttle = keysRef.current.accelerate ? 1 : .56;
        const braking = keysRef.current.brake ? 1 : 0;
        const baseSpeed = 50 + throttle * 29 + trackConfig.speedBonus + Math.sin(timestamp * .004) * 3 + (finalRush ? 5 : 0);
        const collisionSlow = now < impactUntilRef.current ? 20 : 0;
        const desiredSpeed = clamp(baseSpeed + (boostActive ? 30 : 0) - braking * 30 - collisionSlow, braking ? 28 : 42, 118);
        hudNow.speed += (desiredSpeed - hudNow.speed) * Math.min(1, delta * (braking ? 7.2 : 4.4));
        hudNow.timeLeft = Math.max(0, hudNow.timeLeft - delta);
        hudNow.averageSpeed += (hudNow.speed - hudNow.averageSpeed) * delta * .28;
        playerRef.current.distance += hudNow.speed * delta;
        const completedLaps = Math.floor(playerRef.current.distance / trackConfig.lapDistance);
        const lap = Math.min(lapTargetRef.current, Math.max(1, completedLaps + 1)) as LapCount;
        if (lap > hudNow.laps) {
          const lapTime = Math.round(50000 + Math.max(0, 90 - hudNow.averageSpeed) * 105 + Math.random() * 650 - trackConfig.speedBonus * 120);
          hudNow.bestLapMs = Math.min(hudNow.bestLapMs, lapTime);
          hudNow.feed = `LAP ${Math.min(completedLaps + 1, lapTargetRef.current)} / ${lapTargetRef.current} — fastest sector just turned green.`;
          playerRef.current.lastLapDistance = playerRef.current.distance;
        }
        hudNow.laps = lap;
        hudNow.score += Math.round(hudNow.speed * delta * 1.18 * mode.scoreMultiplier * difficultyConfig.scoreMultiplier);

        racersRef.current.forEach((racer, index) => {
          const rivalBoost = racer.main && Math.sin(timestamp * .0018) > .995 ? 10 : 0;
          const latePressure = hudNow.timeLeft < 24 ? difficultyConfig.pressure : 0;
          racer.distance += (racer.baseSpeed + Math.sin(timestamp * .002 + index) * 3 + rivalBoost + latePressure) * delta;
          if (Math.random() < delta * .18) racer.targetX = clamp(racer.targetX + (Math.random() - .5) * .24, .15, .85);
          racer.x += (racer.targetX - racer.x) * Math.min(1, delta * 1.25);
          if (racer.main && racer.distance < playerRef.current.distance - 180) racer.distance = playerRef.current.distance - 120;
          if (racer.main && racer.distance > playerRef.current.distance + 650) racer.distance = playerRef.current.distance + 520;
        });
        const ordered = [...racersRef.current].sort((a, b) => b.distance - a.distance);
        const playerPosition = 1 + ordered.filter((racer) => racer.distance > playerRef.current.distance).length;
        const rival = racersRef.current[0];
        hudNow.position = playerPosition;
        hudNow.rivalPosition = 1 + ordered.findIndex((racer) => racer.main);
        hudNow.rivalGap = Math.abs(rival.distance - playerRef.current.distance) / 58;
        if (playerPosition < lastPositionRef.current) {
          const gain = lastPositionRef.current - playerPosition;
          hudNow.overtakes += gain;
          hudNow.score += Math.round(250 * gain * mode.scoreMultiplier);
          hudNow.feed = gain > 1 ? "CLEAN OVERTAKES +500 — the grid is opening up." : "CLEAN OVERTAKE +250 — RIVAL KART 07 IN RANGE.";
        }
        lastPositionRef.current = playerPosition;
        if (rival.x && Math.abs(rival.distance - playerRef.current.distance) < 64 && Math.abs(rival.x - playerRef.current.x) < .13 && now > impactUntilRef.current + 650) {
          hudNow.score += Math.round(70 * mode.scoreMultiplier);
          hudNow.feed = "SLIPSTREAM BONUS — stay tucked behind Kart 07.";
        }

        spawnRef.current += delta;
        const interval = Math.max(.42, (1.05 - (durationRef.current - hudNow.timeLeft) / 220 - (durationRef.current === 100 ? .12 : 0)) / difficultyConfig.hazardRate);
        if (spawnRef.current > interval) {
          spawnRef.current = 0;
          const roll = Math.random(); const kind: ItemKind = roll < .32 ? "coin" : roll < .54 ? "boost" : roll < .79 + (difficultyConfig.hazardRate - 1) * .08 ? "barrier" : "cone";
          itemsRef.current.push({ id: timestamp + Math.random(), lane: .12 + Math.random() * .76, y: -.12, kind, speedFactor: .8 + Math.random() * .34 });
        }
        itemsRef.current.forEach((item) => { item.y += delta * (.37 + hudNow.speed / 180) * item.speedFactor; });
        const playerHitY = .79;
        itemsRef.current = itemsRef.current.filter((item) => {
          if (item.y > 1.16) return false;
          const close = Math.abs(item.y - playerHitY) < .065 && Math.abs(item.lane - playerRef.current.x) < .13;
          const near = Math.abs(item.y - playerHitY) < .07 && Math.abs(item.lane - playerRef.current.x) < .23;
          if (close) {
            if (item.kind === "coin") { hudNow.coins += 1; hudNow.score += Math.round(340 * mode.scoreMultiplier); hudNow.feed = "RACE TOKEN +340 — keep stacking points."; return false; }
            if (item.kind === "boost") { hudNow.boosts += 1; hudNow.score += Math.round(220 * mode.scoreMultiplier); boostUntilRef.current = now + 1540; hudNow.feed = "BOOST ACTIVATED — HOLD THE LINE."; return false; }
            if (item.kind === "barrier" || item.kind === "cone") { hudNow.collisions += 1; hudNow.score = Math.max(0, hudNow.score - 260); impactUntilRef.current = now + 820; hudNow.feed = item.kind === "cone" ? "CONE CONTACT — reset your rhythm." : "BARRIER HIT — speed reduced."; setImpactActive(true); window.setTimeout(() => setImpactActive(false), 220); return false; }
          } else if (near && (item.kind === "barrier" || item.kind === "cone")) {
            hudNow.score += 55; hudNow.feed = "NEAR MISS +55 — precision racing.";
          }
          return true;
        });
        hudNow.championshipPoints = championshipProjection(hudNow);
        const raceCompleteByLaps = playerRef.current.distance >= trackConfig.lapDistance * lapTargetRef.current;
        if (hudNow.timeLeft <= 0 || raceCompleteByLaps) {
          if (raceCompleteByLaps) hudNow.feed = "FINISH LINE — lap target complete.";
          const final = { ...hudNow, duration: durationRef.current, modeLabel: MODE[durationRef.current].label, trackLabel: trackConfig.label, difficultyLabel: difficultyConfig.label, lapTarget: lapTargetRef.current, rivalCount: rivalCountRef.current, championshipPoints: championshipProjection(hudNow) };
          runRef.current = "finished";
          setFinalRace(final);
          setState("finished");
        }
        if (Math.floor(timestamp / 95) % 5 === 0) syncHud();
      }

      if (boostActive) {
        const glow = ctx.createLinearGradient(0, 0, W, H);
        glow.addColorStop(0, "rgba(239,41,41,0)"); glow.addColorStop(.5, "rgba(255,84,38,.28)"); glow.addColorStop(1, "rgba(239,41,41,0)");
        ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = "rgba(255,170,83,.55)"; ctx.lineWidth = 2;
        for (let i = 0; i < 9; i++) { const x = (i * W / 8 + timestamp * .25) % W; ctx.beginPath(); ctx.moveTo(x, H * .1); ctx.lineTo(x + W * .12, H * .86); ctx.stroke(); }
      }

      // racers draw from the horizon towards player so depth looks correct
      const racerRender = racersRef.current.map((racer) => ({ racer, yRatio: clamp(.72 - (racer.distance - playerRef.current.distance) / 840, .09, .77) })).sort((a, b) => a.yRatio - b.yRatio);
      racerRender.forEach(({ racer, yRatio }) => {
        const p = point(racer.x, yRatio * H);
        const scale = .35 + yRatio * .7;
        kart(p.x, p.y, scale, racer, (racer.targetX - racer.x) * .32, false);
        if (racer.main) {
          ctx.fillStyle = "rgba(8,8,8,.82)"; ctx.fillRect(p.x - 46 * scale, p.y - 58 * scale, 92 * scale, 15 * scale);
          ctx.fillStyle = "#f5f3ed"; ctx.font = `bold ${Math.max(7, 10 * scale)}px Arial`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("RIVAL 07", p.x, p.y - 51 * scale);
        }
      });

      itemsRef.current.forEach((item) => {
        const p = point(item.lane, item.y * H); const scale = .35 + clamp(item.y, 0, 1) * 1.05;
        if (item.kind === "coin") {
          ctx.fillStyle = "#ffbe35"; ctx.beginPath(); ctx.arc(p.x, p.y, 12 * scale, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = "#fff0a8"; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = "#1c1610"; ctx.font = `bold ${Math.max(8, 14 * scale)}px Arial`; ctx.textAlign = "center"; ctx.fillText("S", p.x, p.y + 4 * scale);
        }
        if (item.kind === "boost") {
          ctx.fillStyle = "rgba(255,76,32,.92)"; ctx.fillRect(p.x - 27 * scale, p.y - 11 * scale, 54 * scale, 22 * scale);
          ctx.fillStyle = "#ffd273"; ctx.fillRect(p.x - 14 * scale, p.y - 5 * scale, 28 * scale, 10 * scale);
          ctx.fillStyle = "rgba(255,255,255,.8)"; ctx.fillRect(p.x - 22 * scale, p.y - 2 * scale, 44 * scale, 4 * scale);
        }
        if (item.kind === "barrier") {
          ctx.fillStyle = "#e82626"; ctx.fillRect(p.x - 29 * scale, p.y - 12 * scale, 58 * scale, 24 * scale);
          ctx.fillStyle = "#f4f1ea"; for (let i = -2; i <= 2; i++) ctx.fillRect(p.x + i * 11 * scale - 3 * scale, p.y - 12 * scale, 5 * scale, 24 * scale);
        }
        if (item.kind === "cone") {
          ctx.fillStyle = "#ff782d"; ctx.beginPath(); ctx.moveTo(p.x, p.y - 18 * scale); ctx.lineTo(p.x - 11 * scale, p.y + 14 * scale); ctx.lineTo(p.x + 11 * scale, p.y + 14 * scale); ctx.closePath(); ctx.fill();
          ctx.fillStyle = "#f7efe1"; ctx.fillRect(p.x - 8 * scale, p.y + 2 * scale, 16 * scale, 4 * scale);
        }
      });

      const playerPoint = point(playerRef.current.x, H * .79);
      kart(playerPoint.x, playerPoint.y, 1.02, { body: "#e92828", accent: "#f8efdc", helmet: "#161c23", kartNo: "01" }, (playerRef.current.targetX - playerRef.current.x) * .68, true);
      if (now < impactUntilRef.current) {
        ctx.fillStyle = "rgba(255,70,56,.12)"; ctx.fillRect(0, 0, W, H);
      }
      animationRef.current = requestAnimationFrame(render);
    };
    animationRef.current = requestAnimationFrame(render);
    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      window.removeEventListener("resize", resize);
    };
  }, [syncHud]);

  const useTouch = (key: "left" | "right" | "boost" | "accelerate" | "brake", down: boolean) => { keysRef.current[key] = down; };
  const saveResult = () => {
    if (!finalRace) return;
    const playerName = name.trim();
    if (!/^[a-zA-Z0-9 ]{3,16}$/.test(playerName)) { setNameError("Use 3–16 letters, numbers or spaces only."); return; }
    const score: GameScore = {
      id: `SPR-${Date.now().toString(36).toUpperCase()}`,
      playerName,
      score: finalRace.score,
      position: finalRace.position,
      bestLapMs: finalRace.bestLapMs,
      duration: finalRace.duration,
      coins: finalRace.coins,
      boosts: finalRace.boosts,
      collisions: finalRace.collisions,
      laps: finalRace.laps,
      averageSpeed: Math.round(finalRace.averageSpeed),
      overtakes: finalRace.overtakes,
      championshipPoints: finalRace.championshipPoints,
      rivalName: `${finalRace.rivalCount} AI rivals`,
      badge: badgeFor(finalRace),
      createdAt: new Date().toISOString(),
    };
    saveGameScore(score);
    const tournamentResult = addGameResultToTournament(score);
    setSavedTournamentText(tournamentResult?.tournament ? `${tournamentResult.points} championship points added to ${tournamentResult.tournament.title}.` : "Saved to the local Sprint Challenge board.");
    setSaved(true); setNameError("");
  };

  const currentMode = MODE[duration];
  const currentTrack = TRACKS[track];
  const currentDifficulty = DIFFICULTIES[difficulty];
  const totalRacers = rivalCount + 1;
  return <div className="challenge-layout realistic-challenge">
    <section className="challenge-stage">
      <div className="challenge-topbar"><div><span className="live-badge"><i/>RACE LIVE</span><strong>{state === "running" ? currentMode.label : state === "paused" ? "RACE PAUSED" : state === "finished" ? "CHEQUERED FLAG" : "GRID READY"}</strong></div><div className="challenge-actions">{state === "running" && <button onClick={pauseRace}>Pause</button>}{state === "paused" && <button onClick={resumeRace}>Resume</button>}{state !== "intro" && state !== "finished" && <button onClick={restartRace}>Restart</button>}<Link href="/" className="challenge-exit">Exit</Link></div></div>
      <div className={`challenge-canvas-wrap realistic-track track-${track} difficulty-${difficulty} ${hud.boostActive ? "is-boosting" : ""} ${impactActive ? "has-impact" : ""}`}>
        <canvas ref={canvasRef} className="challenge-canvas" aria-label="Playable Sparkrive kart racing challenge" />
        {state === "intro" && <div className="challenge-overlay intro-overlay setup-overlay"><div className="race-setup-panel">
          <div className="setup-head"><div><span className="eyebrow">Custom race setup</span><h2>Build your <strong>race challenge.</strong></h2></div><p>Choose race duration, circuit, laps, difficulty and how many AI rivals you want before the grid goes green.</p></div>
          <div className="race-setup-grid">
            <div className="setup-group setup-wide"><span className="setup-label">Race duration</span><div className="setup-options setup-options-3">{([60, 90, 100] as GameDuration[]).map((item) => <button type="button" className={duration === item ? "is-selected" : ""} key={item} onClick={() => setDuration(item)}><strong>{item}</strong><span>{MODE[item].label.replace(`${item} `, "")}</span></button>)}</div></div>
            <div className="setup-group setup-wide"><span className="setup-label">Track / Circuit</span><div className="setup-options setup-options-3">{(Object.entries(TRACKS) as Array<[TrackId, typeof TRACKS[TrackId]]>).map(([key, item]) => <button type="button" className={track === key ? "is-selected" : ""} key={key} onClick={() => setTrack(key)}><strong>{item.label}</strong><span>{item.sub}</span></button>)}</div></div>
            <div className="setup-group"><span className="setup-label">Number of laps</span><div className="setup-options setup-options-3 compact-options">{([1, 3, 5] as LapCount[]).map((item) => <button type="button" className={lapTarget === item ? "is-selected" : ""} key={item} onClick={() => setLapTarget(item)}><strong>{item}</strong><span>{item === 1 ? "Lap" : "Laps"}</span></button>)}</div></div>
            <div className="setup-group"><span className="setup-label">Difficulty</span><div className="setup-options setup-options-3">{(Object.entries(DIFFICULTIES) as Array<[DifficultyId, typeof DIFFICULTIES[DifficultyId]]>).map(([key, item]) => <button type="button" className={difficulty === key ? "is-selected" : ""} key={key} onClick={() => setDifficulty(key)}><strong>{item.label}</strong><span>{item.sub}</span></button>)}</div></div>
            <div className="setup-group setup-wide"><span className="setup-label">Race type · choose your rivals</span><div className="setup-options setup-options-4 rival-options">{([1, 2, 3, 4] as RivalCount[]).map((item) => <button type="button" className={rivalCount === item ? "is-selected" : ""} key={item} onClick={() => setRivalCount(item)}><strong>1 vs {item}</strong><span>{item === 1 ? "Head-to-head duel" : `${item} AI rivals on grid`}</span></button>)}</div></div>
          </div>
          <div className="setup-summary"><span>{currentTrack.label}</span><span>{lapTarget} {lapTarget === 1 ? "lap" : "laps"}</span><span>{currentDifficulty.label}</span><span>{totalRacers} racers</span></div>
          <div className="control-guide"><span>← / A steer left</span><span>↑ / W accelerate</span><span>↓ / S brake</span><span>→ / D steer right</span><span>Space boost</span></div>
          {tournamentName && <div className="active-tournament-note">CHAMPIONSHIP ACTIVE · {tournamentName}</div>}<button className="button setup-start" onClick={startRace}>Start race challenge <span>→</span></button>
        </div></div>}
        {state === "paused" && <div className="challenge-overlay pause-overlay"><span className="eyebrow">Race control</span><h2>Grid <strong>paused.</strong></h2><p>Your timing, score and kart position are locked.</p><button className="button" onClick={resumeRace}>Resume race <span>→</span></button></div>}
        {state === "finished" && finalRace && <div className="challenge-overlay result-overlay"><span className="eyebrow">Race result</span><h2>Chequered <strong>flag.</strong></h2><p className="result-mode">{finalRace.modeLabel} · {finalRace.trackLabel} · {finalRace.difficultyLabel} · {finalRace.lapTarget} laps · 1 vs {finalRace.rivalCount}</p><div className="result-metrics result-metrics-wide"><div><span>Position</span><strong>P{finalRace.position}</strong></div><div><span>Race score</span><strong>{finalRace.score.toLocaleString()}</strong></div><div><span>Champ pts</span><strong>+{finalRace.championshipPoints}</strong></div><div><span>Best lap</span><strong>{formatLap(finalRace.bestLapMs)}</strong></div><div><span>Overtakes</span><strong>{finalRace.overtakes}</strong></div><div><span>Badge</span><strong>{badgeFor(finalRace)}</strong></div></div>{!saved ? <div className="score-save"><label>Driver display name<input value={name} maxLength={16} placeholder="Enter your name" onChange={(event) => setName(event.target.value)} /></label>{nameError && <small>{nameError}</small>}<button className="button" onClick={saveResult}>Add to leaderboard <span>→</span></button></div> : <div className="score-saved"><strong>{savedTournamentText}</strong><div className="saved-actions"><Link className="button button-outline" href="/leaderboard">View leaderboard <span>→</span></Link><Link className="button button-outline" href="/tournaments">Tournament standings <span>→</span></Link></div></div>}<div className="result-actions"><button onClick={restartRace}>Race again</button><Link href="/tournaments">Continue tournament</Link><Link href="/">Return home</Link></div></div>}
      </div>
      <div className="challenge-touch-controls challenge-control-deck"><button onPointerDown={() => useTouch("left", true)} onPointerUp={() => useTouch("left", false)} onPointerCancel={() => useTouch("left", false)} onPointerLeave={() => useTouch("left", false)} aria-label="Steer left"><span>←</span><strong>Steer left</strong></button><button className="touch-accelerate" onPointerDown={() => useTouch("accelerate", true)} onPointerUp={() => useTouch("accelerate", false)} onPointerCancel={() => useTouch("accelerate", false)} onPointerLeave={() => useTouch("accelerate", false)} aria-label="Accelerate"><span>↑</span><strong>Accelerate</strong></button><button className="touch-brake" onPointerDown={() => useTouch("brake", true)} onPointerUp={() => useTouch("brake", false)} onPointerCancel={() => useTouch("brake", false)} onPointerLeave={() => useTouch("brake", false)} aria-label="Brake"><span>↓</span><strong>Brake</strong></button><button onPointerDown={() => useTouch("right", true)} onPointerUp={() => useTouch("right", false)} onPointerCancel={() => useTouch("right", false)} onPointerLeave={() => useTouch("right", false)} aria-label="Steer right"><span>→</span><strong>Steer right</strong></button><button className="touch-boost" onPointerDown={() => useTouch("boost", true)} onPointerUp={() => useTouch("boost", false)} onPointerCancel={() => useTouch("boost", false)} onPointerLeave={() => useTouch("boost", false)} aria-label="Use boost"><span>✦</span><strong>Boost</strong></button></div>
    </section>
    <aside className="challenge-sidebar"><div className="challenge-hud"><div className="challenge-hud-title"><span className="live-badge"><i/>LIVE</span><span>{formatTime(hud.timeLeft)}</span></div><div className="speed-gauge"><div className="speed-ring" style={{ "--speed": `${Math.min(100, hud.speed)}%` } as CSSProperties}><strong>{Math.round(hud.speed)}</strong><span>KM/H</span></div><div><span className="live-label">Current position</span><strong>P{hud.position}<small>/{rivalCountRef.current + 1}</small></strong><p>{hud.boostActive ? "Boost active — hold your line." : `Rival Kart 07 ${hud.rivalGap.toFixed(1)}s away.`}</p></div></div><div className="hud-grid"><div><span>Lap</span><strong>{hud.laps}/{lapTargetRef.current}</strong></div><div><span>Race score</span><strong>{hud.score.toLocaleString()}</strong></div><div><span>Tokens</span><strong>{hud.coins}</strong></div><div><span>Champ pts</span><strong>+{hud.championshipPoints}</strong></div><div><span>Best lap</span><strong>{formatLap(hud.bestLapMs)}</strong></div><div><span>Rival</span><strong>P{hud.rivalPosition}</strong></div></div></div><div className="setup-live-card"><span className="eyebrow">Race setup</span><div><strong>{TRACKS[trackRef.current].label}</strong><small>{TRACKS[trackRef.current].sub}</small></div><div className="setup-live-grid"><span>{MODE[durationRef.current].label}</span><span>{DIFFICULTIES[difficultyRef.current].label}</span><span>{lapTargetRef.current} laps</span><span>1 vs {rivalCountRef.current}</span></div></div><div className="race-feed"><span className="eyebrow">Live race feed</span><strong>{hud.feed}</strong><small>{hud.boostActive ? "BOOST ACTIVE" : hud.timeLeft <= 10 && state === "running" ? "FINAL 10 SECONDS" : "RIVAL KART 07 IN RANGE"}</small></div><GameLeaderboard compact /></aside>
  </div>;
}
