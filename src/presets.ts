export const BACKGROUNDS = [
  {
    id: 'midnight-violet',
    name: 'Midnight Violet',
    css: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 45%, #0f172a 100%)',
  },
  {
    id: 'sunset-amber',
    name: 'Sunset Amber',
    css: 'linear-gradient(135deg, #7c2d12 0%, #db2777 50%, #4c1d95 100%)',
  },
  {
    id: 'ocean-glass',
    name: 'Ocean Glass',
    css: 'linear-gradient(135deg, #0f172a 0%, #0369a1 50%, #0d9488 100%)',
  },
  {
    id: 'emerald-noir',
    name: 'Emerald Noir',
    css: 'linear-gradient(135deg, #022c22 0%, #065f46 50%, #09090b 100%)',
  },
  {
    id: 'studio-carbon',
    name: 'Studio Carbon',
    css: 'linear-gradient(135deg, #18181b 0%, #27272a 50%, #09090b 100%)',
  },
  {
    id: 'rose-quartz',
    name: 'Rose Quartz',
    css: 'linear-gradient(135deg, #4c0519 0%, #9d174d 50%, #1e1b4b 100%)',
  },
];

export const STRICT_MANUS_PROMPT_TEMPLATE = (duration: number) =>
  `You are a strict ScreenPlay Auto-Edit Director. Watch the attached screen recording (duration: ${duration.toFixed(1)}s).
Output ONLY a valid JSON array of shot directives with NO markdown, NO commentary:
[
  {
    "start": 0.0,
    "end": 3.5,
    "zoom": 1.65,
    "panX": 50,
    "panY": 40,
    "action": "zoom_in",
    "reason": "Focus on primary UI action"
  }
]
Rules:
1. "start" and "end" must be numbers in seconds within [0, ${duration.toFixed(1)}].
2. "zoom" must be between 1.0 and 2.5.
3. "panX" and "panY" are percentages (0-100) targeting the exact cursor/UI focus point.
4. "action" must be one of: "zoom_in", "pan", "cut", "reset".
5. Keep cuts tight; remove dead air > 1.5s.`;
