import { CanvasConfig, EditorThemeId, ProjectSettings, ScreenPlayProject, StageWindow } from './types';

export const EDITOR_THEMES: Record<
  EditorThemeId,
  {
    bg: string;
    surface: string;
    card: string;
    border: string;
    text: string;
    muted: string;
    stageBg: string;
  }
> = {
  Graphite: {
    bg: '#0c0d10',
    surface: '#121317',
    card: '#191b20',
    border: '#272932',
    text: '#f4f4f6',
    muted: '#8e929f',
    stageBg: '#090a0d',
  },
  Onyx: {
    bg: '#050506',
    surface: '#0b0b0e',
    card: '#131418',
    border: '#202229',
    text: '#ffffff',
    muted: '#7d818e',
    stageBg: '#040405',
  },
  Plum: {
    bg: '#120e18',
    surface: '#181320',
    card: '#211a2c',
    border: '#342945',
    text: '#f6f2ff',
    muted: '#a496ba',
    stageBg: '#0d0912',
  },
  Porcelain: {
    bg: '#eef0f4',
    surface: '#f7f8fa',
    card: '#ffffff',
    border: '#dcdfe6',
    text: '#14161c',
    muted: '#646a78',
    stageBg: '#e4e7ed',
  },
  Frost: {
    bg: '#0e131a',
    surface: '#131922',
    card: '#1a222e',
    border: '#293547',
    text: '#eef5ff',
    muted: '#8aa0bc',
    stageBg: '#0a0e14',
  },
  Sand: {
    bg: '#171411',
    surface: '#1e1a16',
    card: '#27221d',
    border: '#3a322a',
    text: '#f7f2eb',
    muted: '#a99c8d',
    stageBg: '#120f0c',
  },
};

export const DESKTOP_SIZE_PRESETS = [
  { label: '16:9 — 1920×1080', width: 1920, height: 1080 },
  { label: '9:16 — 1080×1920', width: 1080, height: 1920 },
  { label: '1:1 — 1080×1080', width: 1080, height: 1080 },
  { label: '4:5 — 1080×1350', width: 1080, height: 1350 },
  { label: '21:9 — 2560×1080', width: 2560, height: 1080 },
  { label: 'Custom 2000×2000', width: 2000, height: 2000 },
];

export const WALLPAPER_SWATCHES = [
  '#1e2f66',
  '#d8654a',
  '#24262b',
  '#0f172a',
  '#1f3a33',
  '#3b2a4f',
  '#5b3a29',
  '#6b7280',
  '#e5e1d8',
  '#f4f4f5',
  '#00b140',
  '#0047bb',
];

export const KOKORO_VOICES = [
  { group: 'American female', voices: ['Heart', 'Bella', 'Nicole', 'Aoede', 'Kore', 'Sarah', 'Alloy', 'Nova', 'Sky'] },
  { group: 'American male', voices: ['Michael', 'Fenrir', 'Puck'] },
  { group: 'British female', voices: ['Emma', 'Isabella'] },
  { group: 'British male', voices: ['George', 'Fable'] },
];

export const APPROACH_PRESETS: Record<string, { inPct: number; outPct: number; bezier: string }> = {
  Smooth: { inPct: 65, outPct: 65, bezier: 'cubic-bezier(0.65, 0, 0.35, 1)' },
  Linear: { inPct: 0, outPct: 0, bezier: 'cubic-bezier(0, 0, 1, 1)' },
  Gentle: { inPct: 45, outPct: 45, bezier: 'cubic-bezier(0.45, 0, 0.55, 1)' },
  Strong: { inPct: 85, outPct: 85, bezier: 'cubic-bezier(0.85, 0, 0.15, 1)' },
  'Ease in': { inPct: 75, outPct: 0, bezier: 'cubic-bezier(0.75, 0, 1, 1)' },
  'Ease out': { inPct: 0, outPct: 75, bezier: 'cubic-bezier(0, 0, 0.25, 1)' },
};

export const TOUR_STEPS = [
  {
    title: 'Welcome to ScreenPlay',
    body: 'ScreenPlay makes window animations: your footage pops onto a fake desktop and one cursor moves it around. This tour uses the real editor, so what you make stays in your project. Press Esc to leave any time.',
  },
  {
    title: 'Media Pool & StageRec',
    body: 'Drop videos, images, audio, or a .sor recording into the Media pool on the left — or record your real screen right inside the browser.',
  },
  {
    title: 'Desktop Assets (+ Window)',
    body: 'Click the green + Window button at the top-left of the stage to spawn Media windows, Code snippets, Messaging chats, Text boxes, Figma frames, Lottie vectors, or Notifications.',
  },
  {
    title: 'Virtual Cursor (+ Cursor)',
    body: 'Use the green + Cursor button to add Park, Drag, Path, Arrow, or Hide actions. Drag the purple ellipse handles directly on the desktop stage.',
  },
  {
    title: 'Actions Timeline',
    body: 'Scrub the white playhead, split clips with the Blade tool, toggle Snapping, and stack Camera, Cursor, Window, and Audio tracks.',
  },
  {
    title: 'Voice Over, Speak & Subtitles',
    body: 'Record a live voice-over, generate speech with 16 Kokoro voices, or auto-generate synced subtitles right from the timeline toolbar.',
  },
  {
    title: 'Visuals & Camera Effects',
    body: 'The right inspector adapts automatically: tune Depth of Field, Camera Shake, Fisheye & Chromatic Aberration, Motion Blur, Shadows, Taskbar glass, and Wallpapers.',
  },
  {
    title: 'Approach Curves & Framing',
    body: 'Select any cursor Path or Window take to fine-tune cubic-bezier easing curves, framing percentages, and type-specific props like code error squiggles.',
  },
  {
    title: 'Project Settings & SFX',
    body: 'Open Project Settings (gear icon) to switch OS Themes (StageOS, Retro, Office, Studio), cursor glyphs, record player vinyl card, and interactive SFX.',
  },
  {
    title: 'Auto Edit AI + Manus MCP',
    body: 'Use the Auto Edit AI panel to apply Manus-trained shot directives (zoom, pan, shake, text, VFX, SFX) or connect live to your Opera GX manus.im tab.',
  },
  {
    title: 'Snapshot & Render',
    body: 'Capture a crisp PNG snapshot anytime or open Render to export MP4/WebM/MOV/PNG sequence at up to 4K 60fps.',
  },
];

export const DEFAULT_CANVAS: CanvasConfig = {
  presetLabel: 'Custom 2000×2000',
  width: 2000,
  height: 2000,
  fps: 30,
  clock: '09:41',
  zoom: 1,
  centerX: 50,
  centerY: 50,
  dof: {
    inFocus: 'Auto: front-most window in view',
    perLayer: 0,
    maxBlur: 24,
    dollyZoom: 0,
    blurInFront: false,
    rackFocus: true,
    pullDuration: 0.12,
    curve: 'cubic-bezier(0.65, 0, 0.35, 1)',
  },
  shake: {
    swayStrength: 0,
    swaySmoothness: 1.4,
    across: 100,
    upDown: 100,
    shakePx: 0,
    speedHz: 8,
    breathingPct: 0,
    zoomInfluence: 1,
    pattern: 0,
  },
  lens: {
    fullStrengthZoom: 3,
    strengthAt1x: 0,
    ramp: 1.6,
    fisheye: 0,
    flatCentre: 0,
    edgeFade: 0,
    aberration: 0,
    edgeBlur: 0,
    pixelGrid: 0,
    gridCell: 4,
    vignette: 0,
    vignetteSize: 50,
    halation: 0,
    halationSpread: 50,
    opticalX: 0,
    opticalY: 0,
  },
  motionBlur: {
    shutter: 'crisp',
    maxSmear: 200,
  },
  shadows: {
    target: 'Windows',
    mode: 'Default',
    blur: 34,
    offset: 14,
    opacity: 38,
  },
  taskbar: {
    show: true,
    scale: 1,
    iconMargin: 14,
    lift: 0,
    glassBlur: 22,
    glassTint: '#ffffff',
    tintStrength: 18,
    edgeHighlight: 28,
    cornerRadius: 30,
    iconSpacing: 12,
  },
  desktopIcons: {
    scale: 1,
    edgeMargin: 24,
    gap: 2,
    items: [
      { id: 'di-1', name: 'Projects', color: '#60a5fa' },
      { id: 'di-2', name: 'Footage', color: '#a78bfa' },
    ],
  },
  wallpaper: {
    color: '#1e2f66',
    imageUrl: null,
    videoUrl: null,
  },
};

export const DEFAULT_SETTINGS: ProjectSettings = {
  osTheme: 'StageOS',
  windowFrames: 'Built-in',
  closeAtEnd: true,
  titleBarHeight: 48,
  titleFont: 'Archivo (default)',
  titleSize: 15,
  cornerRadius: 14,
  contentRoundness: 8,
  borderThickness: 3,
  recordPlayer: false,
  showMouseCursor: true,
  loadingCursor: false,
  invertIBeam: true,
  cursorSize: 1,
  sfxEnabled: true,
  sfxEvents: {
    windowOpen: true,
    windowClose: true,
    mouseClick: true,
    dragMove: true,
    typing: true,
  },
};

export function createWindowPreset(type: StageWindow['type'], zIndex = 2, startTime = 0): StageWindow {
  const id = `win-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const base: StageWindow = {
    id,
    type,
    title:
      type === 'code'
        ? 'Code snippet'
        : type === 'messaging'
        ? 'Sam'
        : type === 'textbox'
        ? 'Text box'
        : type === 'figma'
        ? 'Figma'
        : type === 'lottie'
        ? 'Lottie'
        : type === 'notifications'
        ? 'Notifications'
        : 'Media window',
    x: 50,
    y: 48,
    width: type === 'notifications' ? 42 : type === 'messaging' ? 38 : 62,
    height: type === 'notifications' ? 18 : type === 'messaging' ? 54 : 46,
    zIndex,
    startTime,
    endTime: 10,
    fullscreen: false,
    showTitle: true,
    alwaysOnTop: false,
    showInTaskbar: true,
    style: 'Plain',
    theme: 'Dark',
    cornerRadius: 14,
    contentRoundness: 8,
    dropShadow: 'Desktop',
    mediaScale: 1,
  };

  if (type === 'code') {
    base.code = {
      language: 'TypeScript',
      content: `import { readFile } from 'node:fs/promises';\n\nexport interface Frame {\n  index: number;\n  timestamp: number;\n  data: Uint8Array;\n}\n\n/** Decode keyframe packets first. */\nexport async function loadFrames(path: string): Promise<Frame[]> {\n  const raw = await readFile(path);\n  const frames: Frame[] = [];\n  return frames;\n}`,
      tabWidth: 4,
      font: 'JetBrains Mono',
      lineNumbers: true,
      statusBar: true,
      errorLines: '10',
      rowWash: true,
      gutterDot: true,
      squiggle: true,
    };
  } else if (type === 'messaging') {
    base.messaging = {
      theme: 'Light',
      bubbleColor: '#0b93f6',
      contactName: 'Sam',
      messages: [
        { id: 'm1', sender: 'them', text: 'Hey, are you ready to ship v2.49?', time: '9:40 AM' },
        { id: 'm2', sender: 'me', text: 'Rendering the ScreenPlay cut right now 🚀', time: '9:41 AM' },
      ],
    };
  } else if (type === 'textbox') {
    base.textbox = {
      mode: 'Sticky note',
      noteColor: '#ffef9f',
      header: true,
      headerColor: '#f2dc7c',
      textColor: '#2b2a20',
      highlightColor: '#4078dc',
      textSize: 32,
      font: 'Figtree',
      content: 'Make your screen perform.',
    };
  } else if (type === 'figma') {
    base.figma = {
      frame: 'Home',
      fit: 'Contain',
      background: '#111827',
      liveText: true,
    };
  } else if (type === 'lottie') {
    base.lottie = {
      preset: 'Orb Pulse',
      loop: true,
      speed: 1,
      background: '#18181b',
    };
  } else if (type === 'notifications') {
    base.notifications = {
      transparent: false,
      toastColor: '#2c2c35',
      textColor: '#f4f4f6',
      subtextColor: '#a1a1ad',
      appName: 'ScreenPlay',
      headline: 'Render complete',
      body: 'Exported 2000×2000 @ 60fps',
    };
  }
  return base;
}

export function createInitialProject(): ScreenPlayProject {
  const codeWin = createWindowPreset('code', 1, 0);
  const msgWin = createWindowPreset('messaging', 2, 0.5);
  msgWin.x = 50;
  msgWin.y = 49;
  msgWin.width = 24;
  msgWin.height = 56;
  const figmaWin = createWindowPreset('figma', 3, 1.0);
  figmaWin.x = 50;
  figmaWin.y = 48;
  figmaWin.width = 46;
  figmaWin.height = 30;

  return {
    id: 'proj-default',
    name: 'New Project',
    updatedAt: new Date().toISOString(),
    duration: 10,
    canvas: structuredClone(DEFAULT_CANVAS),
    settings: structuredClone(DEFAULT_SETTINGS),
    windows: [codeWin, msgWin, figmaWin],
    cursorActions: [
      {
        id: 'cur-1',
        type: 'Path',
        start: 0.15,
        length: 3.0,
        shape: 'Ellipse',
        easePct: 25,
        centerX: 50,
        centerY: 50,
        width: 20,
        height: 12,
        rotation: 0,
        cursorGlyph: 'Default',
        travelAuto: 0,
        approachPreset: 'Smooth',
        inPct: 65,
        outPct: 65,
        cubicBezier: 'cubic-bezier(0.65, 0, 0.35, 1)',
        overridden: true,
      },
    ],
    cameraKeyframes: [],
    audioClips: [],
    subtitles: [],
    mediaPool: [
      { id: 'mp-1', name: 'Code snippet take', category: 'Recordings', kind: 'scene', duration: 5, windowType: 'code', onTimeline: true },
      { id: 'mp-2', name: 'Messaging take · hey, are you t...', category: 'Recordings', kind: 'scene', duration: 3, windowType: 'messaging', onTimeline: true },
      { id: 'mp-3', name: 'Text box take', category: 'Recordings', kind: 'scene', duration: 3, windowType: 'textbox', onTimeline: false },
      { id: 'mp-4', name: 'Figma take · Home', category: 'Recordings', kind: 'scene', duration: 4, windowType: 'figma', onTimeline: true },
      { id: 'mp-5', name: 'Lottie take · Orb Pulse', category: 'Recordings', kind: 'scene', duration: 3, windowType: 'lottie', onTimeline: false },
      { id: 'mp-6', name: 'Notifications take', category: 'Recordings', kind: 'scene', duration: 3, windowType: 'notifications', onTimeline: false },
    ],
  };
}

export function createRetroTemplateProject(): ScreenPlayProject {
  const base = createInitialProject();
  base.id = `proj-retro-${Date.now()}`;
  base.name = 'Retro Desktop Cut';
  base.settings.osTheme = 'Retro';
  base.settings.windowFrames = 'Retro';
  base.canvas.wallpaper.color = '#008080';
  return base;
}

export const STRICT_MANUS_PROMPT_TEMPLATE = (duration: number) =>
  `Watch the video (duration: ${duration.toFixed(1)}s) and output ONLY a valid JSON array of shot directives for ScreenPlay Motion Studio (zoom, pan, cameraShake, text, vfx, sfx, concurrentNotes).`;
