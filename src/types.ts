export type AspectRatio = '16:9' | '9:16' | '1:1' | '4:3';

export interface ZoomKeyframe {
  id: string;
  startTime: number;
  endTime: number;
  zoom: number; // 1.0 to 3.0
  panX: number; // 0 to 100 (%)
  panY: number; // 0 to 100 (%)
  easing: 'smooth' | 'snappy' | 'linear';
  reason?: string;
}

export interface CutSegment {
  id: string;
  startTime: number;
  endTime: number;
  label?: string;
}

export interface CanvasSettings {
  background: string;
  padding: number;
  borderRadius: number;
  shadow: number;
  aspectRatio: AspectRatio;
  cursorHighlight: boolean;
  cursorSize: number;
  playbackRate: number;
}

export interface ShotDirective {
  start: number;
  end: number;
  zoom: number;
  panX: number;
  panY: number;
  action: 'zoom_in' | 'pan' | 'cut' | 'reset';
  reason: string;
}
