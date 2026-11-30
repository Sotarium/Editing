import React, { useState } from 'react';
import {
  Camera,
  ChevronDown,
  ChevronRight,
  Trash2,
  Plus,
  Bot,
  MousePointer2,
  Sliders,
  Sparkles,
  AlertTriangle,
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
  onApplyAutoEdit: (directives: import('../types').ShotDirective[]) => void;
}

const SectionCard: React.FC<{
  title: string;
  defaultOpen?: boolean;
  children: React.ReactNode;
}> = ({ title, defaultOpen = true, children }) => {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="rounded-xl bg-[#191b20] border border-[#272932] overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full px-3 py-2.5 flex items-center justify-between text-[12px] font-medium text-zinc-200 hover:bg-white/[0.02] cursor-pointer"
      >
        <span>{title}</span>
        {open ? (
          <ChevronDown className="w-3.5 h-3.5 text-zinc-500" />
        ) : (
          <ChevronRight className="w-3.5 h-3.5 text-zinc-500" />
        )}
      </button>
      {open && <div className="px-3 pb-3 pt-0.5 flex flex-col gap-2.5 text-[11px]">{children}</div>}
    </div>
  );
};

const SliderRow: React.FC<{
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (v: number) => void;
}> = ({ label, value, min, max, step = 1, unit = '', onChange }) => (
  <div className="flex flex-col gap-1">
    <div className="flex items-center justify-between text-zinc-400">
      <span>{label}</span>
      <span className="font-mono text-zinc-200">
        {Number.isInteger(step) ? value : value.toFixed(2)}
        {unit}
      </span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
      className="w-full h-1.5 rounded-full appearance-none bg-[#272932] accent-white cursor-pointer"
    />
  </div>
);

export const RightInspector: React.FC<RightInspectorProps> = ({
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
    <aside className="w-[310px] shrink-0 bg-[#121317] border-l border-[#272932] flex flex-col min-h-0">
      {/* Mode bar matching ScreenPlay Visuals header */}
      <div className="px-2.5 py-2 border-b border-[#272932] flex items-center justify-between gap-1 shrink-0">
        <div className="flex items-center gap-1">
          <button
            onClick={() => setMode('canvas')}
            className={`px-2 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1 cursor-pointer ${
              mode === 'canvas' ? 'bg-[#272932] text-white' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Sliders className="w-3 h-3" />
            Visuals
          </button>
          {selectedWindow && (
            <button
              onClick={() => setMode('window')}
              className={`px-2 py-1 rounded-lg text-[11px] font-medium cursor-pointer ${
                mode === 'window' ? 'bg-[#272932] text-white' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              Window
            </button>
          )}
          {selectedCursor && (
            <button
              onClick={() => setMode('cursor')}
              className={`px-2 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1 cursor-pointer ${
                mode === 'cursor' ? 'bg-[#272932] text-white' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <MousePointer2 className="w-3 h-3" />
              Path
            </button>
          )}
        </div>
        <button
          onClick={() => setMode('ai')}
          className={`px-2 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1 cursor-pointer ${
            mode === 'ai'
              ? 'bg-violet-600/30 text-violet-200 border border-violet-500/40'
              : 'text-violet-300/80 hover:text-violet-200 hover:bg-violet-500/10'
          }`}
        >
          <Bot className="w-3 h-3" />
          Auto AI
        </button>
      </div>

      {/* Scrollable Inspector Cards */}
      <div className="flex-1 overflow-y-auto p-2.5 flex flex-col gap-2.5">
        {mode === 'ai' && (
          <div className="rounded-xl bg-[#191b20] border border-[#272932] p-3">
            <AutoEditPanel duration={duration} onApplyDirectives={onApplyAutoEdit} />
          </div>
        )}

        {mode === 'cursor' && selectedCursor && (
          <>
            <div className="rounded-xl bg-[#191b20] border border-[#272932] p-3 flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-md bg-violet-500/20 text-violet-300 flex items-center justify-center">
                    <Sparkles className="w-3.5 h-3.5" />
                  </span>
                  <span className="text-xs font-semibold text-white">{selectedCursor.type}</span>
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
                    title="Delete cursor action"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <label className="bg-[#121317] border border-[#272932] rounded-lg px-2.5 py-1.5 flex items-center justify-between">
                  <span className="text-zinc-500">Start</span>
                  <input
                    type="number"
                    step={0.05}
                    value={selectedCursor.start}
                    onChange={(e) => onUpdateCursor(selectedCursor.id, { start: Number(e.target.value) })}
                    className="w-14 bg-transparent text-right font-mono text-zinc-100 focus:outline-none"
                  />
                </label>
                <label className="bg-[#121317] border border-[#272932] rounded-lg px-2.5 py-1.5 flex items-center justify-between">
                  <span className="text-zinc-500">Length</span>
                  <input
                    type="number"
                    step={0.1}
                    value={selectedCursor.length}
                    onChange={(e) => onUpdateCursor(selectedCursor.id, { length: Math.max(0.1, Number(e.target.value)) })}
                    className="w-14 bg-transparent text-right font-mono text-zinc-100 focus:outline-none"
                  />
                </label>
              </div>
            </div>

            <SectionCard title="Path">
              <div className="grid grid-cols-2 gap-1 bg-[#121317] p-1 rounded-lg border border-[#272932]">
                {(['Ellipse', 'Custom points'] as const).map((shape) => (
                  <button
                    key={shape}
                    onClick={() => onUpdateCursor(selectedCursor.id, { shape })}
                    className={`py-1 rounded-md text-[11px] font-medium cursor-pointer ${
                      selectedCursor.shape === shape ? 'bg-[#272932] text-white' : 'text-zinc-400'
                    }`}
                  >
                    {shape}
                  </button>
                ))}
              </div>
              <SliderRow
                label="Ease in / out"
                value={selectedCursor.easePct}
                min={0}
                max={100}
                unit="%"
                onChange={(v) => onUpdateCursor(selectedCursor.id, { easePct: v })}
              />
              <div className="grid grid-cols-2 gap-2">
                <label className="bg-[#121317] border border-[#272932] rounded-lg px-2 py-1.5 flex items-center justify-between">
                  <span className="text-zinc-500">Centre X</span>
                  <input
                    type="number"
                    value={selectedCursor.centerX}
                    onChange={(e) => onUpdateCursor(selectedCursor.id, { centerX: Number(e.target.value) })}
                    className="w-12 bg-transparent text-right font-mono text-zinc-100 focus:outline-none"
                  />
                </label>
                <label className="bg-[#121317] border border-[#272932] rounded-lg px-2 py-1.5 flex items-center justify-between">
                  <span className="text-zinc-500">Centre Y</span>
                  <input
                    type="number"
                    value={selectedCursor.centerY}
                    onChange={(e) => onUpdateCursor(selectedCursor.id, { centerY: Number(e.target.value) })}
                    className="w-12 bg-transparent text-right font-mono text-zinc-100 focus:outline-none"
                  />
                </label>
                <label className="bg-[#121317] border border-[#272932] rounded-lg px-2 py-1.5 flex items-center justify-between">
                  <span className="text-zinc-500">Width</span>
                  <input
                    type="number"
                    value={selectedCursor.width}
                    onChange={(e) => onUpdateCursor(selectedCursor.id, { width: Number(e.target.value) })}
                    className="w-12 bg-transparent text-right font-mono text-zinc-100 focus:outline-none"
                  />
                </label>
                <label className="bg-[#121317] border border-[#272932] rounded-lg px-2 py-1.5 flex items-center justify-between">
                  <span className="text-zinc-500">Height</span>
                  <input
                    type="number"
                    value={selectedCursor.height}
                    onChange={(e) => onUpdateCursor(selectedCursor.id, { height: Number(e.target.value) })}
                    className="w-12 bg-transparent text-right font-mono text-zinc-100 focus:outline-none"
                  />
                </label>
              </div>
              <SliderRow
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
                className="w-full bg-[#121317] border border-[#272932] rounded-lg px-2.5 py-1.5 text-zinc-200 focus:outline-none"
              >
                {(['Default', 'Pointer', 'Loading', 'Grab', 'Hand', 'Beam'] as CursorGlyph[]).map((g) => (
                  <option key={g} value={g}>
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
              {/* Interactive Bezier Curve Preview */}
              <div className="h-24 rounded-lg bg-[#121317] border border-[#272932] p-2 relative">
                <svg viewBox="0 0 100 60" className="w-full h-full overflow-visible">
                  <line x1="0" y1="55" x2="100" y2="5" stroke="#272932" strokeDasharray="2 2" strokeWidth="1" />
                  <path
                    d={`M 0 55 C ${selectedCursor.inPct} 55, ${100 - selectedCursor.outPct} 5, 100 5`}
                    fill="none"
                    stroke="#ffffff"
                    strokeWidth="2"
                  />
                  <circle cx={selectedCursor.inPct} cy="55" r="3" fill="#8b5cf6" />
                  <circle cx={100 - selectedCursor.outPct} cy="5" r="3" fill="#8b5cf6" />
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
                        ? 'bg-white text-black'
                        : 'bg-[#121317] text-zinc-300 border border-[#272932]'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
              <div className="text-[10px] text-zinc-500">
                In {selectedCursor.inPct}% · Out {selectedCursor.outPct}%
              </div>
              <input
                type="text"
                value={selectedCursor.cubicBezier}
                onChange={(e) => onUpdateCursor(selectedCursor.id, { cubicBezier: e.target.value })}
                className="w-full bg-[#121317] border border-[#272932] rounded-lg px-2.5 py-1.5 font-mono text-[10px] text-zinc-200 focus:outline-none"
              />
            </SectionCard>
          </>
        )}

        {mode === 'window' && selectedWindow && (
          <>
            <div className="rounded-xl bg-[#191b20] border border-[#272932] p-3 flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-white">{selectedWindow.title}</div>
                <div className="text-[10px] text-zinc-400 uppercase">{selectedWindow.type} window</div>
              </div>
              <button
                onClick={() => onDeleteWindow(selectedWindow.id)}
                className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 cursor-pointer"
                title="Delete window"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>

            <SectionCard title="Placement & Sizing">
              <div className="grid grid-cols-2 gap-2">
                <SliderRow
                  label="X"
                  value={Math.round(selectedWindow.x)}
                  min={0}
                  max={100}
                  unit="%"
                  onChange={(v) => onUpdateWindow(selectedWindow.id, { x: v })}
                />
                <SliderRow
                  label="Y"
                  value={Math.round(selectedWindow.y)}
                  min={0}
                  max={100}
                  unit="%"
                  onChange={(v) => onUpdateWindow(selectedWindow.id, { y: v })}
                />
                <SliderRow
                  label="Width"
                  value={Math.round(selectedWindow.width)}
                  min={15}
                  max={100}
                  unit="%"
                  onChange={(v) => onUpdateWindow(selectedWindow.id, { width: v })}
                />
                <SliderRow
                  label="Height"
                  value={Math.round(selectedWindow.height)}
                  min={12}
                  max={100}
                  unit="%"
                  onChange={(v) => onUpdateWindow(selectedWindow.id, { height: v })}
                />
              </div>
              <label className="flex items-center justify-between text-zinc-300">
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
                className="w-full bg-[#121317] border border-[#272932] rounded-lg px-2.5 py-1.5 text-zinc-200 focus:outline-none"
                placeholder="Window title"
              />
              <div className="grid grid-cols-2 gap-1 bg-[#121317] p-1 rounded-lg border border-[#272932]">
                {(['Dark', 'Light'] as const).map((th) => (
                  <button
                    key={th}
                    onClick={() => onUpdateWindow(selectedWindow.id, { theme: th })}
                    className={`py-1 rounded-md text-[11px] font-medium cursor-pointer ${
                      selectedWindow.theme === th ? 'bg-[#272932] text-white' : 'text-zinc-400'
                    }`}
                  >
                    {th}
                  </button>
                ))}
              </div>
              <SliderRow
                label="Corner radius"
                value={selectedWindow.cornerRadius}
                min={0}
                max={32}
                unit=" px"
                onChange={(v) => onUpdateWindow(selectedWindow.id, { cornerRadius: v })}
              />
              <SliderRow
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
                  rows={5}
                  value={selectedWindow.code.content}
                  onChange={(e) =>
                    onUpdateWindow(selectedWindow.id, {
                      code: { ...selectedWindow.code!, content: e.target.value },
                    })
                  }
                  className="w-full bg-[#121317] border border-[#272932] rounded-lg p-2 font-mono text-[10px] text-zinc-200 focus:outline-none"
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
                    className="w-24 bg-[#121317] border border-[#272932] rounded px-2 py-1 text-right font-mono text-zinc-200"
                  />
                </div>
                <label className="flex items-center justify-between text-zinc-300">
                  <span>Line numbers</span>
                  <input
                    type="checkbox"
                    checked={selectedWindow.code.lineNumbers}
                    onChange={(e) =>
                      onUpdateWindow(selectedWindow.id, {
                        code: { ...selectedWindow.code!, lineNumbers: e.target.checked },
                      })
                    }
                  />
                </label>
                <label className="flex items-center justify-between text-zinc-300">
                  <span>Error squiggle</span>
                  <input
                    type="checkbox"
                    checked={selectedWindow.code.squiggle}
                    onChange={(e) =>
                      onUpdateWindow(selectedWindow.id, {
                        code: { ...selectedWindow.code!, squiggle: e.target.checked },
                      })
                    }
                  />
                </label>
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
                  className="py-1.5 rounded-lg bg-[#272932] hover:bg-[#323540] text-zinc-100 flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> Add message
                </button>
              </SectionCard>
            )}

            {selectedWindow.type === 'textbox' && selectedWindow.textbox && (
              <SectionCard title="Text box">
                <div className="grid grid-cols-3 gap-1 bg-[#121317] p-1 rounded-lg border border-[#272932]">
                  {(['Sticky note', 'Title screen', 'Windowed'] as const).map((m) => (
                    <button
                      key={m}
                      onClick={() =>
                        onUpdateWindow(selectedWindow.id, {
                          textbox: { ...selectedWindow.textbox!, mode: m },
                        })
                      }
                      className={`py-1 rounded text-[10px] cursor-pointer ${
                        selectedWindow.textbox?.mode === m ? 'bg-[#272932] text-white' : 'text-zinc-400'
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
                  className="w-full bg-[#121317] border border-[#272932] rounded-lg p-2 text-zinc-200 focus:outline-none"
                />
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400">Note colour</span>
                  <input
                    type="color"
                    value={selectedWindow.textbox.noteColor}
                    onChange={(e) =>
                      onUpdateWindow(selectedWindow.id, {
                        textbox: { ...selectedWindow.textbox!, noteColor: e.target.value },
                      })
                    }
                  />
                </div>
                <SliderRow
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

            {selectedWindow.type === 'notifications' && selectedWindow.notifications && (
              <SectionCard title="Notifications">
                <input
                  type="text"
                  value={selectedWindow.notifications.headline}
                  onChange={(e) =>
                    onUpdateWindow(selectedWindow.id, {
                      notifications: { ...selectedWindow.notifications!, headline: e.target.value },
                    })
                  }
                  className="w-full bg-[#121317] border border-[#272932] rounded px-2 py-1 text-zinc-200"
                />
                <input
                  type="text"
                  value={selectedWindow.notifications.body}
                  onChange={(e) =>
                    onUpdateWindow(selectedWindow.id, {
                      notifications: { ...selectedWindow.notifications!, body: e.target.value },
                    })
                  }
                  className="w-full bg-[#121317] border border-[#272932] rounded px-2 py-1 text-zinc-200"
                />
              </SectionCard>
            )}
          </>
        )}

        {mode === 'canvas' && (
          <>
            <SectionCard title="Canvas">
              <select
                value={canvas.presetLabel}
                onChange={(e) => {
                  const found = DESKTOP_SIZE_PRESETS.find((p) => p.label === e.target.value);
                  if (found) {
                    onUpdateCanvas({ presetLabel: found.label, width: found.width, height: found.height });
                  }
                }}
                className="w-full bg-[#121317] border border-[#272932] rounded-lg px-2.5 py-1.5 text-zinc-200 focus:outline-none"
              >
                {DESKTOP_SIZE_PRESETS.map((p) => (
                  <option key={p.label} value={p.label}>
                    {p.label}
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-2">
                <label className="bg-[#121317] border border-[#272932] rounded-lg px-2 py-1 flex items-center justify-between">
                  <span className="text-zinc-500">Width</span>
                  <input
                    type="number"
                    value={canvas.width}
                    onChange={(e) => onUpdateCanvas({ width: Number(e.target.value) })}
                    className="w-14 bg-transparent text-right font-mono text-zinc-200 focus:outline-none"
                  />
                </label>
                <label className="bg-[#121317] border border-[#272932] rounded-lg px-2 py-1 flex items-center justify-between">
                  <span className="text-zinc-500">Height</span>
                  <input
                    type="number"
                    value={canvas.height}
                    onChange={(e) => onUpdateCanvas({ height: Number(e.target.value) })}
                    className="w-14 bg-transparent text-right font-mono text-zinc-200 focus:outline-none"
                  />
                </label>
              </div>
            </SectionCard>

            <SectionCard title="Camera position">
              <SliderRow
                label="Zoom"
                value={canvas.zoom}
                min={0.5}
                max={3}
                step={0.05}
                unit="×"
                onChange={(v) => onUpdateCanvas({ zoom: v })}
              />
              <SliderRow
                label="Centre X"
                value={canvas.centerX}
                min={0}
                max={100}
                step={0.5}
                unit="%"
                onChange={(v) => onUpdateCanvas({ centerX: v })}
              />
              <SliderRow
                label="Centre Y"
                value={canvas.centerY}
                min={0}
                max={100}
                step={0.5}
                unit="%"
                onChange={(v) => onUpdateCanvas({ centerY: v })}
              />
              <button
                onClick={() => onUpdateCanvas({ zoom: 1, centerX: 50, centerY: 50 })}
                className="py-1.5 rounded-lg bg-[#272932] hover:bg-[#323540] text-zinc-200 flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Camera className="w-3 h-3" /> Reset framing
              </button>
            </SectionCard>

            <SectionCard title="Depth of field" defaultOpen={false}>
              <SliderRow
                label="Per layer"
                value={canvas.dof.perLayer}
                min={0}
                max={12}
                step={0.5}
                unit=" px"
                onChange={(v) => onUpdateCanvas({ dof: { ...canvas.dof, perLayer: v } })}
              />
              <SliderRow
                label="Max blur"
                value={canvas.dof.maxBlur}
                min={0}
                max={48}
                unit=" px"
                onChange={(v) => onUpdateCanvas({ dof: { ...canvas.dof, maxBlur: v } })}
              />
              <SliderRow
                label="Dolly zoom"
                value={canvas.dof.dollyZoom}
                min={-50}
                max={50}
                unit="%"
                onChange={(v) => onUpdateCanvas({ dof: { ...canvas.dof, dollyZoom: v } })}
              />
            </SectionCard>

            <SectionCard title="Camera shake" defaultOpen={false}>
              <SliderRow
                label="Sway strength"
                value={canvas.shake.swayStrength}
                min={0}
                max={30}
                step={0.5}
                unit=" px"
                onChange={(v) => onUpdateCanvas({ shake: { ...canvas.shake, swayStrength: v } })}
              />
              <SliderRow
                label="Shake"
                value={canvas.shake.shakePx}
                min={0}
                max={25}
                step={0.5}
                unit=" px"
                onChange={(v) => onUpdateCanvas({ shake: { ...canvas.shake, shakePx: v } })}
              />
              <SliderRow
                label="Speed"
                value={canvas.shake.speedHz}
                min={1}
                max={24}
                step={0.5}
                unit=" Hz"
                onChange={(v) => onUpdateCanvas({ shake: { ...canvas.shake, speedHz: v } })}
              />
              <SliderRow
                label="Breathing"
                value={canvas.shake.breathingPct}
                min={0}
                max={15}
                step={0.5}
                unit="%"
                onChange={(v) => onUpdateCanvas({ shake: { ...canvas.shake, breathingPct: v } })}
              />
            </SectionCard>

            <SectionCard title="Lens" defaultOpen={false}>
              <SliderRow
                label="Vignette"
                value={canvas.lens.vignette}
                min={0}
                max={100}
                unit="%"
                onChange={(v) => onUpdateCanvas({ lens: { ...canvas.lens, vignette: v } })}
              />
              <SliderRow
                label="Aberration"
                value={canvas.lens.aberration}
                min={0}
                max={100}
                unit="%"
                onChange={(v) => onUpdateCanvas({ lens: { ...canvas.lens, aberration: v } })}
              />
              <SliderRow
                label="Pixel grid"
                value={canvas.lens.pixelGrid}
                min={0}
                max={100}
                unit="%"
                onChange={(v) => onUpdateCanvas({ lens: { ...canvas.lens, pixelGrid: v } })}
              />
              <SliderRow
                label="Edge blur"
                value={canvas.lens.edgeBlur}
                min={0}
                max={20}
                unit=" px"
                onChange={(v) => onUpdateCanvas({ lens: { ...canvas.lens, edgeBlur: v } })}
              />
            </SectionCard>

            <SectionCard title="Shadows" defaultOpen={false}>
              <div className="grid grid-cols-3 gap-1 bg-[#121317] p-1 rounded-lg border border-[#272932]">
                {(['Default', 'Custom', 'None'] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => onUpdateCanvas({ shadows: { ...canvas.shadows, mode: m } })}
                    className={`py-1 rounded text-[10px] cursor-pointer ${
                      canvas.shadows.mode === m ? 'bg-[#272932] text-white' : 'text-zinc-400'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
              {canvas.shadows.mode === 'Custom' && (
                <>
                  <SliderRow
                    label="Blur"
                    value={canvas.shadows.blur}
                    min={0}
                    max={80}
                    unit=" px"
                    onChange={(v) => onUpdateCanvas({ shadows: { ...canvas.shadows, blur: v } })}
                  />
                  <SliderRow
                    label="Offset"
                    value={canvas.shadows.offset}
                    min={0}
                    max={40}
                    unit=" px"
                    onChange={(v) => onUpdateCanvas({ shadows: { ...canvas.shadows, offset: v } })}
                  />
                  <SliderRow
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

            <SectionCard title="Taskbar" defaultOpen={false}>
              <label className="flex items-center justify-between text-zinc-300">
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
                  <SliderRow
                    label="Taskbar scale"
                    value={canvas.taskbar.scale}
                    min={0.6}
                    max={1.5}
                    step={0.05}
                    unit="×"
                    onChange={(v) => onUpdateCanvas({ taskbar: { ...canvas.taskbar, scale: v } })}
                  />
                  <SliderRow
                    label="Glass blur"
                    value={canvas.taskbar.glassBlur}
                    min={0}
                    max={40}
                    unit=" px"
                    onChange={(v) => onUpdateCanvas({ taskbar: { ...canvas.taskbar, glassBlur: v } })}
                  />
                  <SliderRow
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

            <SectionCard title="Wallpaper · Current">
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
              <div className="flex items-center gap-2 pt-1">
                <label className="flex-1 py-1.5 rounded-lg bg-[#121317] border border-[#272932] text-center text-zinc-300 hover:bg-[#272932] cursor-pointer">
                  Upload image…
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f)
                        onUpdateCanvas({
                          wallpaper: { ...canvas.wallpaper, imageUrl: URL.createObjectURL(f), videoUrl: null },
                        });
                    }}
                  />
                </label>
                <label className="flex-1 py-1.5 rounded-lg bg-[#121317] border border-[#272932] text-center text-zinc-300 hover:bg-[#272932] cursor-pointer">
                  Upload video…
                  <input
                    type="file"
                    accept="video/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f)
                        onUpdateCanvas({
                          wallpaper: { ...canvas.wallpaper, videoUrl: URL.createObjectURL(f), imageUrl: null },
                        });
                    }}
                  />
                </label>
              </div>
            </SectionCard>
          </>
        )}
      </div>
    </aside>
  );
};
