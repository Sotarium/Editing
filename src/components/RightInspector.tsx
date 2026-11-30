import React, { memo, useState } from 'react';
import {
  Camera,
  ChevronDown,
  ChevronRight,
  Trash2,
  Plus,
  Bot,
  MousePointer2,
  Sparkles,
  AlertTriangle,
  Diamond,
  ArrowLeftRight,
  Monitor,
  Aperture,
  CircleDot,
  Focus,
  GripVertical,
  Folder,
  PanelBottom,
  Vibrate,
  Zap,
  Image,
} from 'lucide-react';
import {
  APPROACH_PRESETS,
  DESKTOP_SIZE_PRESETS,
  WALLPAPER_SWATCHES,
} from '../presets';
import {
  ApproachPreset,
  CanvasConfig,
  CursorAction,
  CursorGlyph,
  ShotDirective,
  StageWindow,
} from '../types';
import { AutoEditPanel } from './AutoEditPanel';

interface RightInspectorProps {
  mode: 'canvas' | 'window' | 'cursor' | 'ai';
  setMode: (m: 'canvas' | 'window' | 'cursor' | 'ai') => void;
  canvas: CanvasConfig;
  onUpdateCanvas: (patch: Partial<CanvasConfig>) => void;
  selectedWindow: StageWindow | null;
  onUpdateWindow: (id: string, patch: Partial<StageWindow>) => void;
  onDeleteWindow: (id: string) => void;
  selectedCursor: CursorAction | null;
  onUpdateCursor: (id: string, patch: Partial<CursorAction>) => void;
  onDeleteCursor: (id: string) => void;
  duration: number;
  onApplyAutoEdit: (directives: ShotDirective[]) => void;
}

const SectionCard: React.FC<{
  title: string;
  defaultOpen?: boolean;
  icon?: React.ReactNode;
  children: React.ReactNode;
}> = ({ title, defaultOpen = true, icon, children }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="sp-card overflow-hidden shrink-0">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full px-3 py-2.5 flex items-center justify-between text-[12px] font-medium text-zinc-200 hover:bg-white/[0.02] cursor-pointer"
      >
        <div className="flex items-center gap-2">
          {open ? (
            <ChevronDown className="w-3.5 h-3.5 text-zinc-500" />
          ) : (
            <ChevronRight className="w-3.5 h-3.5 text-zinc-500" />
          )}
          {icon}
          <span>{title}</span>
        </div>
        <GripVertical className="w-3.5 h-3.5 text-zinc-600" />
      </button>
      {open && <div className="px-3 pb-3 pt-0.5 flex flex-col gap-2 text-[11px]">{children}</div>}
    </div>
  );
};

/** ScreenPlay's signature pill-bar slider with vertical hairline thumb */
const BarSlider: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (v: number) => void;
}> = ({ label, value, min, max, step = 1, unit = '', onChange }) => {
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min || 1)) * 100));

  const updateFromClientX = (rect: DOMRect, clientX: number) => {
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const raw = min + ratio * (max - min);
    const snapped = Math.round(raw / step) * step;
    onChange(Number(snapped.toFixed(4)));
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    updateFromClientX(rect, e.clientX);
    const onMove = (ev: MouseEvent) => updateFromClientX(rect, ev.clientX);
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  return (
    <div
      onMouseDown={handleMouseDown}
      className="relative h-7 rounded-lg bg-[#111115] border border-white/[0.06] overflow-hidden cursor-ew-resize select-none flex items-center justify-between px-2.5"
    >
      <div
        className="absolute inset-y-0 left-0 bg-white/[0.06] pointer-events-none"
        style={{ width: `${pct}%` }}
      />
      <div
        className="absolute inset-y-1 w-[1.5px] bg-white/40 pointer-events-none"
        style={{ left: `${pct}%` }}
      />
      <span className="relative z-10 text-zinc-400 text-[11px]">{label}</span>
      <span className="relative z-10 font-mono text-zinc-200 text-[11px]">
        {Number.isInteger(step) ? Math.round(value) : value.toFixed(2)}
        {unit}
      </span>
    </div>
  );
};

export const RightInspector: React.FC<RightInspectorProps> = memo(
  ({
    mode,
    setMode,
    canvas,
    onUpdateCanvas,
    selectedWindow,
    onUpdateWindow,
    onDeleteWindow,
    selectedCursor,
    onUpdateCursor,
    onDeleteCursor,
    duration,
    onApplyAutoEdit,
  }) => {
    return (
      <aside className="w-[306px] shrink-0 sp-panel flex flex-col min-h-0 overflow-hidden">
        {/* Visuals Header matching ScreenPlay */}
        <div className="px-3 py-2.5 border-b border-white/[0.06] flex items-center justify-between gap-1 shrink-0">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setMode('canvas')}
              className={`px-2 py-1 rounded-md text-[11px] font-medium flex items-center gap-1 cursor-pointer ${
                mode === 'canvas' ? 'bg-white/[0.09] text-white' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <span>Visuals</span>
            </button>
            {selectedWindow && (
              <button
                onClick={() => setMode('window')}
                className={`px-2 py-1 rounded-md text-[11px] font-medium cursor-pointer ${
                  mode === 'window' ? 'bg-white/[0.09] text-white' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                Window
              </button>
            )}
            {selectedCursor && (
              <button
                onClick={() => setMode('cursor')}
                className={`px-2 py-1 rounded-md text-[11px] font-medium flex items-center gap-1 cursor-pointer ${
                  mode === 'cursor' ? 'bg-white/[0.09] text-white' : 'text-zinc-400 hover:text-zinc-200'
                }`}
              >
                <MousePointer2 className="w-3 h-3" />
                Path
              </button>
            )}
          </div>
          <button
            onClick={() => setMode('ai')}
            className={`px-2 py-1 rounded-md text-[11px] font-medium flex items-center gap-1 cursor-pointer ${
              mode === 'ai'
                ? 'bg-violet-500/25 text-violet-200 border border-violet-500/40'
                : 'text-violet-300/80 hover:text-violet-200 hover:bg-violet-500/10'
            }`}
          >
            <Bot className="w-3 h-3" />
            Auto AI
          </button>
        </div>

        {/* Scrollable Inspector Body */}
        <div className="flex-1 overflow-y-auto p-2.5 flex flex-col gap-2.5">
          {mode === 'ai' && (
            <div className="sp-card p-3">
              <AutoEditPanel duration={duration} onApplyDirectives={onApplyAutoEdit} />
            </div>
          )}

          {mode === 'cursor' && selectedCursor && (
            <>
              <div className="sp-card p-3 flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-md bg-violet-500/25 text-violet-300 flex items-center justify-center">
                      <Sparkles className="w-3.5 h-3.5" />
                    </span>
                    <span className="text-[12px] font-semibold text-white">{selectedCursor.type}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {selectedCursor.overridden && (
                      <span className="px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[10px] flex items-center gap-1">
                        <AlertTriangle className="w-2.5 h-2.5" />
                        Overridden
                      </span>
                    )}
                    <button
                      onClick={() => onDeleteCursor(selectedCursor.id)}
                      className="p-1 text-zinc-400 hover:text-rose-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <label className="sp-inset px-2.5 py-1.5 flex items-center justify-between">
                    <span className="text-zinc-500">Start</span>
                    <input
                      type="number"
                      step={0.05}
                      value={selectedCursor.start}
                      onChange={(e) => onUpdateCursor(selectedCursor.id, { start: Number(e.target.value) })}
                      className="w-14 bg-transparent text-right font-mono text-zinc-100 focus:outline-none"
                    />
                  </label>
                  <label className="sp-inset px-2.5 py-1.5 flex items-center justify-between">
                    <span className="text-zinc-500">Length</span>
                    <input
                      type="number"
                      step={0.1}
                      value={selectedCursor.length}
                      onChange={(e) =>
                        onUpdateCursor(selectedCursor.id, { length: Math.max(0.1, Number(e.target.value)) })
                      }
                      className="w-14 bg-transparent text-right font-mono text-zinc-100 focus:outline-none"
                    />
                  </label>
                </div>
              </div>

              <SectionCard title="Path">
                <div className="grid grid-cols-2 gap-1 sp-inset p-1">
                  {(['Ellipse', 'Custom points'] as const).map((shape) => (
                    <button
                      key={shape}
                      onClick={() => onUpdateCursor(selectedCursor.id, { shape })}
                      className={`py-1 rounded-md text-[11px] font-medium cursor-pointer ${
                        selectedCursor.shape === shape ? 'bg-white/[0.12] text-white' : 'text-zinc-400'
                      }`}
                    >
                      {shape}
                    </button>
                  ))}
                </div>
                <BarSlider
                  label="Ease in / out"
                  value={selectedCursor.easePct}
                  min={0}
                  max={100}
                  unit="%"
                  onChange={(v) => onUpdateCursor(selectedCursor.id, { easePct: v })}
                />
                <div className="grid grid-cols-2 gap-1.5">
                  <button className="py-1.5 rounded-lg bg-white/[0.08] text-white font-medium text-[11px] cursor-pointer">
                    Default
                  </button>
                  <button className="py-1.5 rounded-lg sp-inset text-zinc-400 text-[11px] cursor-pointer">
                    Linear
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <label className="sp-inset px-2.5 py-1.5 flex items-center justify-between">
                    <span className="text-zinc-500">Centre X</span>
                    <input
                      type="number"
                      value={selectedCursor.centerX}
                      onChange={(e) => onUpdateCursor(selectedCursor.id, { centerX: Number(e.target.value) })}
                      className="w-12 bg-transparent text-right font-mono text-zinc-100 focus:outline-none"
                    />
                  </label>
                  <label className="sp-inset px-2.5 py-1.5 flex items-center justify-between">
                    <span className="text-zinc-500">Centre Y</span>
                    <input
                      type="number"
                      value={selectedCursor.centerY}
                      onChange={(e) => onUpdateCursor(selectedCursor.id, { centerY: Number(e.target.value) })}
                      className="w-12 bg-transparent text-right font-mono text-zinc-100 focus:outline-none"
                    />
                  </label>
                  <label className="sp-inset px-2.5 py-1.5 flex items-center justify-between">
                    <span className="text-zinc-500">Width</span>
                    <input
                      type="number"
                      value={selectedCursor.width}
                      onChange={(e) => onUpdateCursor(selectedCursor.id, { width: Number(e.target.value) })}
                      className="w-12 bg-transparent text-right font-mono text-zinc-100 focus:outline-none"
                    />
                  </label>
                  <label className="sp-inset px-2.5 py-1.5 flex items-center justify-between">
                    <span className="text-zinc-500">Height</span>
                    <input
                      type="number"
                      value={selectedCursor.height}
                      onChange={(e) => onUpdateCursor(selectedCursor.id, { height: Number(e.target.value) })}
                      className="w-12 bg-transparent text-right font-mono text-zinc-100 focus:outline-none"
                    />
                  </label>
                </div>
                <BarSlider
                  label="Rotation"
                  value={selectedCursor.rotation}
                  min={-180}
                  max={180}
                  unit="°"
                  onChange={(v) => onUpdateCursor(selectedCursor.id, { rotation: v })}
                />
                <select
                  value={selectedCursor.cursorGlyph}
                  onChange={(e) =>
                    onUpdateCursor(selectedCursor.id, { cursorGlyph: e.target.value as CursorGlyph })
                  }
                  className="w-full sp-inset px-2.5 py-1.5 text-zinc-200 focus:outline-none"
                >
                  {(['Default', 'Pointer', 'Loading', 'Grab', 'Hand', 'Beam'] as CursorGlyph[]).map((g) => (
                    <option key={g} value={g} className="bg-[#18181d]">
                      {g}
                    </option>
                  ))}
                </select>
              </SectionCard>

              <SectionCard title="Approach">
                <div className="flex items-center justify-between text-zinc-400">
                  <span>Travel · auto</span>
                  <span className="font-mono text-zinc-200">{selectedCursor.travelAuto.toFixed(2)} s</span>
                </div>
                {/* Interactive Bezier Curve Preview matching ScreenPlay */}
                <div className="h-24 sp-inset p-2 relative">
                  <svg viewBox="0 0 100 60" className="w-full h-full overflow-visible">
                    <line x1="0" y1="20" x2="100" y2="20" stroke="rgba(255,255,255,0.05)" strokeWidth="0.6" />
                    <line x1="0" y1="40" x2="100" y2="40" stroke="rgba(255,255,255,0.05)" strokeWidth="0.6" />
                    <line x1="33" y1="0" x2="33" y2="60" stroke="rgba(255,255,255,0.05)" strokeWidth="0.6" />
                    <line x1="66" y1="0" x2="66" y2="60" stroke="rgba(255,255,255,0.05)" strokeWidth="0.6" />
                    <line
                      x1="0"
                      y1="55"
                      x2="100"
                      y2="5"
                      stroke="rgba(255,255,255,0.18)"
                      strokeDasharray="2 2"
                      strokeWidth="0.8"
                    />
                    <path
                      d={`M 0 55 C ${selectedCursor.inPct} 55, ${100 - selectedCursor.outPct} 5, 100 5`}
                      fill="none"
                      stroke="#ffffff"
                      strokeWidth="1.8"
                    />
                    <line x1="0" y1="55" x2={selectedCursor.inPct} y2="55" stroke="#8b5cf6" strokeWidth="1" />
                    <line x1="100" y1="5" x2={100 - selectedCursor.outPct} y2="5" stroke="#8b5cf6" strokeWidth="1" />
                    <circle cx={selectedCursor.inPct} cy="55" r="2.8" fill="#8b5cf6" />
                    <circle cx={100 - selectedCursor.outPct} cy="5" r="2.8" fill="#8b5cf6" />
                    <text x={selectedCursor.inPct - 2} y="49" fill="#8e929f" fontSize="6">
                      in
                    </text>
                    <text x={100 - selectedCursor.outPct - 4} y="14" fill="#8e929f" fontSize="6">
                      out
                    </text>
                  </svg>
                </div>
                <div className="flex flex-wrap gap-1">
                  {(Object.keys(APPROACH_PRESETS) as ApproachPreset[]).map((preset) => (
                    <button
                      key={preset}
                      onClick={() => {
                        const p = APPROACH_PRESETS[preset];
                        onUpdateCursor(selectedCursor.id, {
                          approachPreset: preset,
                          inPct: p.inPct,
                          outPct: p.outPct,
                          cubicBezier: p.bezier,
                        });
                      }}
                      className={`px-2 py-1 rounded-md text-[10px] font-medium cursor-pointer ${
                        selectedCursor.approachPreset === preset
                          ? 'bg-white text-black font-semibold'
                          : 'sp-inset text-zinc-300 hover:bg-white/10'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
                <div className="flex items-center justify-between text-[10px] text-zinc-500">
                  <span>
                    In {selectedCursor.inPct}% · Out {selectedCursor.outPct}%
                  </span>
                  <button
                    onClick={() =>
                      onUpdateCursor(selectedCursor.id, {
                        inPct: selectedCursor.outPct,
                        outPct: selectedCursor.inPct,
                      })
                    }
                    className="flex items-center gap-1 text-zinc-300 hover:text-white cursor-pointer"
                  >
                    <ArrowLeftRight className="w-3 h-3" /> Mirror
                  </button>
                </div>
                <input
                  type="text"
                  value={selectedCursor.cubicBezier}
                  onChange={(e) => onUpdateCursor(selectedCursor.id, { cubicBezier: e.target.value })}
                  className="w-full sp-inset px-2.5 py-1.5 font-mono text-[10px] text-zinc-200 focus:outline-none"
                />
                <button className="w-full py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.08] text-zinc-200 font-medium flex items-center justify-center gap-1.5 cursor-pointer">
                  <Diamond className="w-3 h-3" /> Add Key
                </button>
              </SectionCard>
            </>
          )}

          {mode === 'window' && selectedWindow && (
            <>
              <div className="sp-card p-3 flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-white">{selectedWindow.title}</div>
                  <div className="text-[10px] text-zinc-400 uppercase">{selectedWindow.type} window</div>
                </div>
                <button
                  onClick={() => onDeleteWindow(selectedWindow.id)}
                  className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              <SectionCard title="Placement & Sizing">
                <div className="grid grid-cols-2 gap-1.5">
                  <BarSlider
                    label="X"
                    value={Math.round(selectedWindow.x)}
                    min={0}
                    max={100}
                    unit="%"
                    onChange={(v) => onUpdateWindow(selectedWindow.id, { x: v })}
                  />
                  <BarSlider
                    label="Y"
                    value={Math.round(selectedWindow.y)}
                    min={0}
                    max={100}
                    unit="%"
                    onChange={(v) => onUpdateWindow(selectedWindow.id, { y: v })}
                  />
                  <BarSlider
                    label="Width"
                    value={Math.round(selectedWindow.width)}
                    min={15}
                    max={100}
                    unit="%"
                    onChange={(v) => onUpdateWindow(selectedWindow.id, { width: v })}
                  />
                  <BarSlider
                    label="Height"
                    value={Math.round(selectedWindow.height)}
                    min={12}
                    max={100}
                    unit="%"
                    onChange={(v) => onUpdateWindow(selectedWindow.id, { height: v })}
                  />
                </div>
                <label className="flex items-center justify-between text-zinc-300 pt-1">
                  <span>Fullscreen</span>
                  <input
                    type="checkbox"
                    checked={selectedWindow.fullscreen}
                    onChange={(e) => onUpdateWindow(selectedWindow.id, { fullscreen: e.target.checked })}
                    className="accent-white"
                  />
                </label>
                <label className="flex items-center justify-between text-zinc-300">
                  <span>Always on top</span>
                  <input
                    type="checkbox"
                    checked={selectedWindow.alwaysOnTop}
                    onChange={(e) => onUpdateWindow(selectedWindow.id, { alwaysOnTop: e.target.checked })}
                    className="accent-white"
                  />
                </label>
              </SectionCard>

              <SectionCard title="Look">
                <input
                  type="text"
                  value={selectedWindow.title}
                  onChange={(e) => onUpdateWindow(selectedWindow.id, { title: e.target.value })}
                  className="w-full sp-inset px-2.5 py-1.5 text-zinc-200 focus:outline-none"
                />
                <div className="grid grid-cols-2 gap-1 sp-inset p-1">
                  {(['Dark', 'Light'] as const).map((th) => (
                    <button
                      key={th}
                      onClick={() => onUpdateWindow(selectedWindow.id, { theme: th })}
                      className={`py-1 rounded-md text-[11px] font-medium cursor-pointer ${
                        selectedWindow.theme === th ? 'bg-white/[0.12] text-white' : 'text-zinc-400'
                      }`}
                    >
                      {th}
                    </button>
                  ))}
                </div>
                <BarSlider
                  label="Corner radius"
                  value={selectedWindow.cornerRadius}
                  min={0}
                  max={32}
                  unit=" px"
                  onChange={(v) => onUpdateWindow(selectedWindow.id, { cornerRadius: v })}
                />
                <BarSlider
                  label="Content roundness"
                  value={selectedWindow.contentRoundness}
                  min={0}
                  max={24}
                  unit=" px"
                  onChange={(v) => onUpdateWindow(selectedWindow.id, { contentRoundness: v })}
                />
              </SectionCard>

              {selectedWindow.type === 'code' && selectedWindow.code && (
                <SectionCard title="Code snippet">
                  <textarea
                    rows={4}
                    value={selectedWindow.code.content}
                    onChange={(e) =>
                      onUpdateWindow(selectedWindow.id, {
                        code: { ...selectedWindow.code!, content: e.target.value },
                      })
                    }
                    className="w-full sp-inset p-2 font-mono text-[10px] text-zinc-200 focus:outline-none"
                  />
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-zinc-400">Error lines</span>
                    <input
                      type="text"
                      value={selectedWindow.code.errorLines}
                      onChange={(e) =>
                        onUpdateWindow(selectedWindow.id, {
                          code: { ...selectedWindow.code!, errorLines: e.target.value },
                        })
                      }
                      className="w-24 sp-inset px-2 py-1 text-right font-mono text-zinc-200"
                    />
                  </div>
                </SectionCard>
              )}

              {selectedWindow.type === 'messaging' && selectedWindow.messaging && (
                <SectionCard title="Messaging">
                  <div className="flex items-center justify-between">
                    <span className="text-zinc-400">Bubble color</span>
                    <input
                      type="color"
                      value={selectedWindow.messaging.bubbleColor}
                      onChange={(e) =>
                        onUpdateWindow(selectedWindow.id, {
                          messaging: { ...selectedWindow.messaging!, bubbleColor: e.target.value },
                        })
                      }
                    />
                  </div>
                  <button
                    onClick={() =>
                      onUpdateWindow(selectedWindow.id, {
                        messaging: {
                          ...selectedWindow.messaging!,
                          messages: [
                            ...selectedWindow.messaging!.messages,
                            {
                              id: `m-${Date.now()}`,
                              sender: selectedWindow.messaging!.messages.length % 2 === 0 ? 'them' : 'me',
                              text: 'New automated message bubble',
                              time: '9:42 AM',
                            },
                          ],
                        },
                      })
                    }
                    className="py-1.5 rounded-lg bg-white/[0.08] hover:bg-white/[0.12] text-zinc-100 flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" /> Add message
                  </button>
                </SectionCard>
              )}

              {selectedWindow.type === 'textbox' && selectedWindow.textbox && (
                <SectionCard title="Text box">
                  <div className="grid grid-cols-3 gap-1 sp-inset p-1">
                    {(['Sticky note', 'Title screen', 'Windowed'] as const).map((m) => (
                      <button
                        key={m}
                        onClick={() =>
                          onUpdateWindow(selectedWindow.id, {
                            textbox: { ...selectedWindow.textbox!, mode: m },
                          })
                        }
                        className={`py-1 rounded text-[10px] cursor-pointer ${
                          selectedWindow.textbox?.mode === m ? 'bg-white/[0.12] text-white' : 'text-zinc-400'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                  <textarea
                    rows={3}
                    value={selectedWindow.textbox.content}
                    onChange={(e) =>
                      onUpdateWindow(selectedWindow.id, {
                        textbox: { ...selectedWindow.textbox!, content: e.target.value },
                      })
                    }
                    className="w-full sp-inset p-2 text-zinc-200 focus:outline-none"
                  />
                  <BarSlider
                    label="Text size"
                    value={selectedWindow.textbox.textSize}
                    min={14}
                    max={72}
                    unit=" px"
                    onChange={(v) =>
                      onUpdateWindow(selectedWindow.id, {
                        textbox: { ...selectedWindow.textbox!, textSize: v },
                      })
                    }
                  />
                </SectionCard>
              )}
            </>
          )}

          {mode === 'canvas' && (
            <>
              <SectionCard title="Canvas" icon={<Monitor className="w-3.5 h-3.5 text-zinc-300" />}>
                <select
                  value={canvas.presetLabel}
                  onChange={(e) => {
                    const found = DESKTOP_SIZE_PRESETS.find((p) => p.label === e.target.value);
                    if (found) {
                      onUpdateCanvas({ presetLabel: found.label, width: found.width, height: found.height });
                    }
                  }}
                  className="w-full sp-inset px-2.5 py-1.5 text-zinc-200 focus:outline-none"
                >
                  {DESKTOP_SIZE_PRESETS.map((p) => (
                    <option key={p.label} value={p.label} className="bg-[#18181d]">
                      {p.label}
                    </option>
                  ))}
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <label className="sp-inset px-2.5 py-1.5 flex items-center justify-between">
                    <span className="text-zinc-500">Width</span>
                    <div className="flex items-center gap-1 font-mono text-zinc-200">
                      <input
                        type="number"
                        value={canvas.width}
                        onChange={(e) => onUpdateCanvas({ width: Number(e.target.value) })}
                        className="w-11 bg-transparent text-right focus:outline-none"
                      />
                      <span className="text-zinc-500">px</span>
                    </div>
                  </label>
                  <label className="sp-inset px-2.5 py-1.5 flex items-center justify-between">
                    <span className="text-zinc-500">Height</span>
                    <div className="flex items-center gap-1 font-mono text-zinc-200">
                      <input
                        type="number"
                        value={canvas.height}
                        onChange={(e) => onUpdateCanvas({ height: Number(e.target.value) })}
                        className="w-11 bg-transparent text-right focus:outline-none"
                      />
                      <span className="text-zinc-500">px</span>
                    </div>
                  </label>
                </div>
              </SectionCard>

              <SectionCard title="Camera position" icon={<Focus className="w-3.5 h-3.5 text-amber-400" />}>
                <BarSlider
                  label="Zoom"
                  value={canvas.zoom}
                  min={0.5}
                  max={3}
                  step={0.05}
                  unit="×"
                  onChange={(v) => onUpdateCanvas({ zoom: v })}
                />
                <div className="grid grid-cols-2 gap-2">
                  <BarSlider
                    label="Centre X"
                    value={canvas.centerX}
                    min={0}
                    max={100}
                    step={0.5}
                    unit="%"
                    onChange={(v) => onUpdateCanvas({ centerX: v })}
                  />
                  <BarSlider
                    label="Centre Y"
                    value={canvas.centerY}
                    min={0}
                    max={100}
                    step={0.5}
                    unit="%"
                    onChange={(v) => onUpdateCanvas({ centerY: v })}
                  />
                </div>
                <button
                  onClick={() => onUpdateCanvas({ zoom: 1, centerX: 50, centerY: 50 })}
                  className="py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.06] text-zinc-200 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Camera className="w-3 h-3" /> Use framing
                </button>
              </SectionCard>

              <SectionCard
                title="Depth of field"
                defaultOpen={false}
                icon={<Aperture className="w-3.5 h-3.5 text-orange-400" />}
              >
                <BarSlider
                  label="Per layer"
                  value={canvas.dof.perLayer}
                  min={0}
                  max={12}
                  step={0.5}
                  unit=" px"
                  onChange={(v) => onUpdateCanvas({ dof: { ...canvas.dof, perLayer: v } })}
                />
                <BarSlider
                  label="Max blur"
                  value={canvas.dof.maxBlur}
                  min={0}
                  max={48}
                  unit=" px"
                  onChange={(v) => onUpdateCanvas({ dof: { ...canvas.dof, maxBlur: v } })}
                />
                <BarSlider
                  label="Dolly zoom"
                  value={canvas.dof.dollyZoom}
                  min={-50}
                  max={50}
                  unit="%"
                  onChange={(v) => onUpdateCanvas({ dof: { ...canvas.dof, dollyZoom: v } })}
                />
              </SectionCard>

              <SectionCard
                title="Camera shake"
                defaultOpen={false}
                icon={<Vibrate className="w-3.5 h-3.5 text-amber-300" />}
              >
                <BarSlider
                  label="Sway strength"
                  value={canvas.shake.swayStrength}
                  min={0}
                  max={30}
                  step={0.5}
                  unit=" px"
                  onChange={(v) => onUpdateCanvas({ shake: { ...canvas.shake, swayStrength: v } })}
                />
                <BarSlider
                  label="Shake"
                  value={canvas.shake.shakePx}
                  min={0}
                  max={25}
                  step={0.5}
                  unit=" px"
                  onChange={(v) => onUpdateCanvas({ shake: { ...canvas.shake, shakePx: v } })}
                />
                <BarSlider
                  label="Speed"
                  value={canvas.shake.speedHz}
                  min={1}
                  max={24}
                  step={0.5}
                  unit=" Hz"
                  onChange={(v) => onUpdateCanvas({ shake: { ...canvas.shake, speedHz: v } })}
                />
              </SectionCard>

              <SectionCard
                title="Lens"
                defaultOpen={false}
                icon={<CircleDot className="w-3.5 h-3.5 text-orange-400" />}
              >
                <BarSlider
                  label="Vignette"
                  value={canvas.lens.vignette}
                  min={0}
                  max={100}
                  unit="%"
                  onChange={(v) => onUpdateCanvas({ lens: { ...canvas.lens, vignette: v } })}
                />
                <BarSlider
                  label="Aberration"
                  value={canvas.lens.aberration}
                  min={0}
                  max={100}
                  unit="%"
                  onChange={(v) => onUpdateCanvas({ lens: { ...canvas.lens, aberration: v } })}
                />
                <BarSlider
                  label="Pixel grid"
                  value={canvas.lens.pixelGrid}
                  min={0}
                  max={100}
                  unit="%"
                  onChange={(v) => onUpdateCanvas({ lens: { ...canvas.lens, pixelGrid: v } })}
                />
              </SectionCard>

              <SectionCard
                title="Motion blur"
                defaultOpen={false}
                icon={<Zap className="w-3.5 h-3.5 text-yellow-300" />}
              >
                <div className="grid grid-cols-3 gap-1 sp-inset p-1">
                  {(['crisp', '180deg', '360deg'] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => onUpdateCanvas({ motionBlur: { ...canvas.motionBlur, shutter: s } })}
                      className={`py-1 rounded text-[10px] cursor-pointer ${
                        canvas.motionBlur.shutter === s ? 'bg-white/[0.12] text-white' : 'text-zinc-400'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <BarSlider
                  label="Max smear"
                  value={canvas.motionBlur.maxSmear}
                  min={0}
                  max={400}
                  unit=" px"
                  onChange={(v) => onUpdateCanvas({ motionBlur: { ...canvas.motionBlur, maxSmear: v } })}
                />
              </SectionCard>

              <SectionCard
                title="Shadows"
                defaultOpen={true}
                icon={<CircleDot className="w-3.5 h-3.5 text-zinc-300" />}
              >
                <div className="grid grid-cols-3 gap-1 sp-inset p-1">
                  {(['Windows', 'Desktop icons', 'Taskbar'] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => onUpdateCanvas({ shadows: { ...canvas.shadows, target: t } })}
                      className={`py-1 rounded text-[10px] truncate px-1 cursor-pointer ${
                        canvas.shadows.target === t ? 'bg-white/[0.12] text-white' : 'text-zinc-400'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                <div className="text-[10px] text-zinc-400 pt-0.5">Drop shadow</div>
                <div className="grid grid-cols-3 gap-1 sp-inset p-1">
                  {(['Default', 'Custom', 'None'] as const).map((m) => (
                    <button
                      key={m}
                      onClick={() => onUpdateCanvas({ shadows: { ...canvas.shadows, mode: m } })}
                      className={`py-1 rounded text-[10px] cursor-pointer ${
                        canvas.shadows.mode === m ? 'bg-white/[0.12] text-white' : 'text-zinc-400'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
                {canvas.shadows.mode === 'Custom' && (
                  <>
                    <BarSlider
                      label="Blur"
                      value={canvas.shadows.blur}
                      min={0}
                      max={80}
                      unit=" px"
                      onChange={(v) => onUpdateCanvas({ shadows: { ...canvas.shadows, blur: v } })}
                    />
                    <BarSlider
                      label="Offset"
                      value={canvas.shadows.offset}
                      min={0}
                      max={40}
                      unit=" px"
                      onChange={(v) => onUpdateCanvas({ shadows: { ...canvas.shadows, offset: v } })}
                    />
                    <BarSlider
                      label="Opacity"
                      value={canvas.shadows.opacity}
                      min={0}
                      max={100}
                      unit="%"
                      onChange={(v) => onUpdateCanvas({ shadows: { ...canvas.shadows, opacity: v } })}
                    />
                  </>
                )}
              </SectionCard>

              <SectionCard
                title="Taskbar"
                defaultOpen={true}
                icon={<PanelBottom className="w-3.5 h-3.5 text-zinc-300" />}
              >
                <label className="flex items-center justify-between sp-inset px-2.5 py-2 text-zinc-300">
                  <span>Show taskbar</span>
                  <input
                    type="checkbox"
                    checked={canvas.taskbar.show}
                    onChange={(e) =>
                      onUpdateCanvas({ taskbar: { ...canvas.taskbar, show: e.target.checked } })
                    }
                    className="accent-white"
                  />
                </label>
                {canvas.taskbar.show && (
                  <>
                    <BarSlider
                      label="Taskbar scale"
                      value={canvas.taskbar.scale}
                      min={0.6}
                      max={1.5}
                      step={0.05}
                      unit="×"
                      onChange={(v) => onUpdateCanvas({ taskbar: { ...canvas.taskbar, scale: v } })}
                    />
                    <BarSlider
                      label="Corner radius"
                      value={canvas.taskbar.cornerRadius}
                      min={4}
                      max={40}
                      unit=" px"
                      onChange={(v) =>
                        onUpdateCanvas({ taskbar: { ...canvas.taskbar, cornerRadius: v } })
                      }
                    />
                  </>
                )}
              </SectionCard>

              <SectionCard
                title="Desktop icons"
                defaultOpen={true}
                icon={<Folder className="w-3.5 h-3.5 text-zinc-300" />}
              >
                <BarSlider
                  label="Icon scale"
                  value={canvas.desktopIcons.scale}
                  min={0.5}
                  max={2}
                  step={0.05}
                  unit="×"
                  onChange={(v) =>
                    onUpdateCanvas({ desktopIcons: { ...canvas.desktopIcons, scale: v } })
                  }
                />
                <BarSlider
                  label="Edge margin"
                  value={canvas.desktopIcons.edgeMargin}
                  min={0}
                  max={64}
                  unit=" px"
                  onChange={(v) =>
                    onUpdateCanvas({ desktopIcons: { ...canvas.desktopIcons, edgeMargin: v } })
                  }
                />
              </SectionCard>

              <SectionCard
                title="Wallpaper · Current"
                defaultOpen={false}
                icon={<Image className="w-3.5 h-3.5 text-zinc-300" />}
              >
                <div className="grid grid-cols-6 gap-1.5">
                  {WALLPAPER_SWATCHES.map((swatch) => (
                    <button
                      key={swatch}
                      onClick={() =>
                        onUpdateCanvas({ wallpaper: { color: swatch, imageUrl: null, videoUrl: null } })
                      }
                      className={`h-6 rounded-md border cursor-pointer ${
                        canvas.wallpaper.color === swatch ? 'border-white ring-1 ring-white' : 'border-white/10'
                      }`}
                      style={{ backgroundColor: swatch }}
                    />
                  ))}
                </div>
              </SectionCard>
            </>
          )}
        </div>
      </aside>
    );
  }
);
