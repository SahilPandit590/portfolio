import { poses } from "./fall-artwork";

export type Pose = { x: number; y: number; scale: number; angle: number };
type Beat = Pose & { scroll: number };
type Cue = { start: number; end: number };
export type Flight = {
  width: number;
  height: number;
  viewportWidth: number;
  viewportHeight: number;
  lightweightArtwork: boolean;
  beats: Beat[];
  impact: Beat;
  approach: Beat;
  floor: number;
  cues: Cue[];
};

export const clamp = (value: number, min = 0, max = 1) => Math.max(min, Math.min(max, value));
export const mix = (start: number, end: number, time: number) => start + (end - start) * time;
export const smoothstep = (value: number) => value * value * (3 - 2 * value);

export function artworkAt(cues: Cue[], scroll: number) {
  const from = cues.findIndex(({ end }) => scroll < end);
  if (from < 0) return { from: poses.length - 1, to: poses.length - 1, progress: 0 };
  const { start, end } = cues[from];
  return { from, to: from + 1, progress: smoothstep(clamp((scroll - start) / Math.max(1, end - start))) };
}

// Interpolate neighboring scroll poses with shared tangents so each turn joins smoothly.
export function glide(beats: Beat[], scroll: number): Pose {
  const index = beats.findIndex((beat) => beat.scroll >= scroll);
  if (index <= 0) return beats[index === 0 ? 0 : beats.length - 1];
  const from = beats[index - 1];
  const to = beats[index];
  const before = beats[index - 2] ?? from;
  const after = beats[index + 1] ?? to;
  const length = to.scroll - from.scroll;
  const t = clamp((scroll - from.scroll) / length);
  const smooth = smoothstep(t);

  function interpolate(key: keyof Pose) {
    const startTangent = (to[key] - before[key]) / (to.scroll - before.scroll) * length;
    const endTangent = (after[key] - from[key]) / (after.scroll - from.scroll) * length;
    return mix(from[key], to[key], smooth) + t * (1 - t)
      * ((1 - t) * startTangent - t * endTangent);
  }

  return { x: interpolate("x"), y: interpolate("y"), scale: interpolate("scale"), angle: interpolate("angle") };
}

type FlightLayout = {
  rect: DOMRectReadOnly;
  floor: DOMRectReadOnly;
  sectionTops: { about: number; work: number; experience: number; contact: number };
  routeBounds?: { start: number; end: number };
  viewportWidth: number;
  viewportHeight: number;
  documentHeight: number;
  scroll: number;
  coarsePointer: boolean;
};

// Convert measured layout into smooth free-fall scroll cues.
export function createFallTrajectory({
  rect, floor, sectionTops, routeBounds, viewportWidth, viewportHeight, documentHeight, scroll, coarsePointer,
}: FlightLayout): Flight {
  const mobile = viewportWidth <= 700;
  const floorY = floor.top + scroll;
  const floorX = floor.left + floor.width / 2;
  const airWidth = Math.min(mobile ? Math.min(116, viewportWidth * 0.36) : 196, viewportHeight * 0.29);
  const landingWidth = Math.min(mobile ? 124 : 194, viewportHeight * 0.4);
  const airScale = Math.min(0.54, airWidth / rect.width);
  const landingScale = Math.min(0.63, landingWidth / rect.width);
  const impactAt = Math.max(1, documentHeight - viewportHeight - clamp(viewportHeight * 0.1, 58, 98));
  const approachAt = Math.max(
    impactAt - clamp(viewportHeight * 0.34, 160, 305),
    Math.min((routeBounds?.end ?? 0) + 85, impactAt - 120),
  );
  const aboutBeat = sectionTops.about - viewportHeight * 0.42;
  const workBeat = sectionTops.work - viewportHeight * 0.18;
  const experienceBeat = Math.min(sectionTops.experience - viewportHeight * 0.19, (routeBounds?.start ?? Infinity) - 70, approachAt - 170);
  const routeStart = routeBounds?.start ?? experienceBeat;
  const routeEnd = routeBounds?.end ?? approachAt;
  const contactBeat = Math.max(sectionTops.contact - viewportHeight * 0.52, (routeBounds?.end ?? -Infinity) + 45);
  const beats: Beat[] = [];

  const add = (at: number, x: number, y: number, scale: number, angle: number) => {
    const previous = beats.at(-1)?.scroll ?? -1;
    beats.push({ scroll: Math.max(previous + 1, at), x, y, scale, angle });
  };

  const seatBottom = rect.bottom + scroll;
  const seatX = rect.left + rect.width / 2;
  add(0, seatX, seatBottom, 1, 0);
  add(48, seatX, seatBottom - 26, 0.98, 0);
  add(150, seatX + viewportWidth * 0.045, seatBottom - 46, 0.86, -6);
  add(aboutBeat,
    viewportWidth * (mobile ? 0.86 : 0.81), viewportHeight * (mobile ? 0.56 : 0.65), airScale * 1.18, -8);
  add(workBeat, viewportWidth * 0.88, viewportHeight * (mobile ? 0.28 : 0.33), airScale * 1.06, 6);
  add(mix(workBeat, experienceBeat, 0.56),
    viewportWidth * 0.89, viewportHeight * (mobile ? 0.37 : 0.40), airScale * 1.04, -3);
  add(experienceBeat,
    viewportWidth * (mobile ? 0.89 : 0.86), viewportHeight * 0.52, airScale * 0.94, -7);
  add(Math.min(contactBeat, approachAt - 75),
    viewportWidth * (mobile ? 0.80 : 0.58), viewportHeight * 0.51, airScale * 1.05, 8);
  add(approachAt, floorX + (mobile ? 18 : 30),
    Math.min(viewportHeight * 0.54, floorY - impactAt - 44), landingScale * 0.94, -4);

  return {
    width: rect.width, height: rect.height, viewportWidth, viewportHeight,
    lightweightArtwork: mobile || coarsePointer,
    beats, floor: floorY, approach: beats[beats.length - 1],
    impact: { scroll: impactAt, x: floorX, y: floorY - impactAt, scale: landingScale, angle: 0 },
    // 11 smooth transition windows across all 12 poses (seated -> lift -> release -> float -> glide -> swoop -> bank -> roll -> flip -> tumble -> settle -> landing).
    cues: [
      { start: 6, end: Math.max(70, aboutBeat * 0.18) },
      { start: Math.max(75, aboutBeat * 0.20), end: Math.max(175, aboutBeat * 0.44) },
      { start: Math.max(185, aboutBeat * 0.48), end: Math.max(290, aboutBeat * 0.78) },
      { start: Math.max(300, aboutBeat * 0.84), end: mix(aboutBeat, workBeat, 0.34) },
      { start: mix(aboutBeat, workBeat, 0.42), end: mix(aboutBeat, workBeat, 0.78) },
      { start: mix(aboutBeat, workBeat, 0.84), end: mix(workBeat, experienceBeat, 0.24) },
      { start: mix(workBeat, experienceBeat, 0.34), end: mix(workBeat, experienceBeat, 0.78) },
      { start: mix(routeStart, routeEnd, 0.08), end: mix(routeStart, routeEnd, 0.32) },
      { start: mix(routeStart, routeEnd, 0.36), end: mix(routeStart, routeEnd, 0.56) },
      { start: mix(routeStart, routeEnd, 0.62), end: mix(routeStart, routeEnd, 0.88) },
      { start: Math.max(routeEnd, approachAt - 105), end: impactAt - 10 },
    ],
  };
}
