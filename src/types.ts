export type EditorThemeId = 'Graphite' | 'Onyx' | 'Plum' | 'Porcelain' | 'Frost' | 'Sand';
export type MotionMode = 'Full' | 'Calm' | 'Off';
export type OSThemeId = 'StageOS' | 'Retro' | 'Office' | 'Studio';

export type WindowType =
  | 'media'
  | 'messaging'
  | 'code'
  | 'figma'
  | 'lottie'
  | 'notifications'
  | 'textbox';

export type CursorActionType = 'Park' | 'Drag' | 'Path' | 'Arrow' | 'Hide';
export type CursorGlyph = 'Default' | 'Pointer' | 'Loading' | 'Grab' | 'Hand' | 'Beam';
export type ApproachPreset = 'Smooth' | 'Linear' | 'Gentle' | 'Strong' | 'Ease in' | 'Ease out';

export interface StageWindow {
  id: string;
  type: WindowType;
  title: string;
  x: number; // % center or top-left
  y: number; // %
  width: number; // %
  height: number; // %
  zIndex: number;
  startTime: number;
  endTime: number;
  fullscreen: boolean;
  showTitle: boolean;
  alwaysOnTop: boolean;
  showInTaskbar: boolean;
  style: 'Plain' | 'Bar' | 'Overlay' | 'Bare';
  theme: 'Dark' | 'Light';
  cornerRadius: number;
  contentRoundness: number;
  dropShadow: 'Desktop' | 'Custom' | 'None';
  mediaScale: number;
  // Type-specific fields
  code?: {
    language: string;
    content: string;
    tabWidth: number;
    font: string;
    lineNumbers: boolean;
    statusBar: boolean;
    errorLines: string;
    rowWash: boolean;
    gutterDot: boolean;
    squiggle: boolean;
  };
  messaging?: {
    theme: 'Light' | 'Dark';
    bubbleColor: string;
    contactName: string;
    messages: { id: string; sender: 'them' | 'me'; text: string; time: string }[];
  };
  textbox?: {
    mode: 'Sticky note' | 'Title screen' | 'Windowed';
    noteColor: string;
    header: boolean;
    headerColor: string;
    textColor: string;
    highlightColor: string;
    textSize: number;
    font: string;
    content: string;
  };
  figma?: {
    frame: string;
    fit: 'Contain' | 'Cover';
    background: string;
    liveText: boolean;
  };
  lottie?: {
    preset: 'Orb Pulse' | 'Check Burst' | 'Wave Ring';
    loop: boolean;
    speed: number;
    background: string;
  };
  notifications?: {
    transparent: boolean;
    toastColor: string;
    textColor: string;
    subtextColor: string;
    appName: string;
    headline: string;
    body: string;
  };
  media?: {
    url: string;
    kind: 'video' | 'image';
    name: string;
  };
}

export interface CursorAction {
  id: string;
  type: CursorActionType;
  start: number;
  length: number;
  shape: 'Ellipse' | 'Custom points';
  easePct: number;
  centerX: number;
  centerY: number;
  width: number;
  height: number;
  rotation: number;
  cursorGlyph: CursorGlyph;
  travelAuto: number;
  approachPreset: ApproachPreset;
  inPct: number;
  outPct: number;
  cubicBezier: string;
  overridden?: boolean;
}

export interface CameraKeyframe {
  id: string;
  start: number;
  end: number;
  zoom: number;
  centerX: number;
  centerY: number;
  reason?: string;
}

export interface AudioClip {
  id: string;
  title: string;
  kind: 'voiceover' | 'tts' | 'music' | 'sfx';
  start: number;
  duration: number;
  url?: string;
  voiceName?: string;
  pace?: number;
  text?: string;
}

export interface SubtitleItem {
  id: string;
  start: number;
  end: number;
  text: string;
}

export interface MediaPoolItem {
  id: string;
  name: string;
  category: 'Recordings' | 'Imported' | 'Power Bin';
  kind: 'scene' | 'video' | 'image' | 'audio';
  duration: number;
  windowType?: WindowType;
  url?: string;
  onTimeline: boolean;
}

export interface CanvasConfig {
  presetLabel: string;
  width: number;
  height: number;
  fps: 24 | 30 | 60;
  clock: string;
  zoom: number;
  centerX: number;
  centerY: number;
  dof: {
    inFocus: string;
    perLayer: number;
    maxBlur: number;
    dollyZoom: number;
    blurInFront: boolean;
    rackFocus: boolean;
    pullDuration: number;
    curve: string;
  };
  shake: {
    swayStrength: number;
    swaySmoothness: number;
    across: number;
    upDown: number;
    shakePx: number;
    speedHz: number;
    breathingPct: number;
    zoomInfluence: number;
    pattern: number;
  };
  lens: {
    fullStrengthZoom: number;
    strengthAt1x: number;
    ramp: number;
    fisheye: number;
    flatCentre: number;
    edgeFade: number;
    aberration: number;
    edgeBlur: number;
    pixelGrid: number;
    gridCell: number;
    vignette: number;
    vignetteSize: number;
    halation: number;
    halationSpread: number;
    opticalX: number;
    opticalY: number;
  };
  motionBlur: {
    shutter: 'crisp' | '180deg' | '360deg';
    maxSmear: number;
  };
  shadows: {
    target: 'Windows' | 'Desktop icons' | 'Taskbar';
    mode: 'Default' | 'Custom' | 'None';
    blur: number;
    offset: number;
    opacity: number;
  };
  taskbar: {
    show: boolean;
    scale: number;
    iconMargin: number;
    lift: number;
    glassBlur: number;
    glassTint: string;
    tintStrength: number;
    edgeHighlight: number;
    cornerRadius: number;
    iconSpacing: number;
  };
  desktopIcons: {
    scale: number;
    edgeMargin: number;
    gap: number;
    items: { id: string; name: string; color: string }[];
  };
  wallpaper: {
    color: string;
    imageUrl: string | null;
    videoUrl: string | null;
  };
}

export interface ProjectSettings {
  osTheme: OSThemeId;
  windowFrames: 'Built-in' | 'Minimal' | 'Retro';
  closeAtEnd: boolean;
  titleBarHeight: number;
  titleFont: string;
  titleSize: number;
  cornerRadius: number;
  contentRoundness: number;
  borderThickness: number;
  recordPlayer: boolean;
  showMouseCursor: boolean;
  loadingCursor: boolean;
  invertIBeam: boolean;
  cursorSize: number;
  sfxEnabled: boolean;
  sfxEvents: {
    windowOpen: boolean;
    windowClose: boolean;
    mouseClick: boolean;
    dragMove: boolean;
    typing: boolean;
  };
}

export interface ScreenPlayProject {
  id: string;
  name: string;
  updatedAt: string;
  duration: number;
  canvas: CanvasConfig;
  settings: ProjectSettings;
  windows: StageWindow[];
  cursorActions: CursorAction[];
  cameraKeyframes: CameraKeyframe[];
  audioClips: AudioClip[];
  subtitles: SubtitleItem[];
  mediaPool: MediaPoolItem[];
}

export interface ShotDirective {
  start: number;
  end: number;
  zoom: number;
  panX: number;
  panY: number;
  action: 'zoom_in' | 'zoom_out' | 'pan' | 'cut' | 'reset';
  reason: string;
  cameraShake?: { enabled: boolean; intensity: number; frequency: number };
  text?: { content: string; font: string; color: string; style: string; position: string };
  vfx?: string[];
  sfx?: { type: string; at: number; volume: number }[];
  concurrentNotes?: string;
}
