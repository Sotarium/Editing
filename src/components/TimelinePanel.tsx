import React, { memo, useState } from 'react';
import {
  MousePointer2,
  Scissors,
  MoveHorizontal,
  Gauge,
  Link2,
  Copy,
  ClipboardPaste,
  Mic,
  Speech,
  Captions,
  Minus,
  Plus,
  Camera,
  Film,
  AudioLines,
  Square,
  Sparkles,
  AppWindow,
} from 'lucide-react';
import { KOKORO_VOICES } from '../presets';
import { AudioClip, CameraKeyframe, CursorAction, StageWindow } from '../types';

interface TimelinePanelProps {
  currentTime: number;
  duration: number;
  onSeek: (t: number) => void;
  windows: StageWindow[];
  selectedWindowId: string | null;
  onSelectWindow: (id: string) => void;
  cursorActions: CursorAction[];
  selectedCursorId: string | null;
  onSelectCursor: (id: string) => void;
  cameraKeyframes: CameraKeyframe[];
  audioClips: AudioClip[];
  onBladeAtPlayhead: () => void;
  onRecordVoiceover: () => void;
  isRecordingVoice: boolean;
  onGenerateSpeak: (text: string, voice: string, pace: number) => void;
  onGenerateSubtitles: () => void;
  onOpenAutoAi: () => void;
}

export const TimelinePanel: React.FC<TimelinePanelProps> = memo(
  ({
    currentTime,
    duration,
    onSeek,
    windows,
    selectedWindowId,
    onSelectWindow,
    cursorActions,
    selectedCursorId,
    onSelectCursor,
    cameraKeyframes,
    audioClips,
    onBladeAtPlayhead,
    onRecordVoiceover,
    isRecordingVoice,
    onGenerateSpeak,
    onGenerateSubtitles,
    onOpenAutoAi,
  }) => {
    const [tool, setTool] = useState<'select' | 'blade' | 'slip' | 'retime'>('select');
    const [snapping, setSnapping] = useState(true);
    const [pxPerSec, setPxPerSec] = useState(52);
    const [showSpeakMenu, setShowSpeakMenu] = useState(false);
    const [speakText, setSpeakText] = useState(
      'ScreenPlay turns raw footage into cinematic window motion.'
    );
    const [speakVoice, setSpeakVoice] = useState('Heart');
    const [speakPace, setSpeakPace] = useState(1.0);

    const fmt = (s: number) => {
      const mins = Math.floor(s / 60);
      const secs = (s % 60).toFixed(2).padStart(5, '0');
      return `${mins}:${secs}`;
    };

    const leadOffset = 2; // -0:02 lead margin like ScreenPlay
    const totalCols = Math.ceil(duration + 6);
    const trackWidthPx = Math.max(720, (totalCols + leadOffset) * pxPerSec);
    const playheadLeft = (currentTime + leadOffset) * pxPerSec;

    const handleRulerClick = (e: React.MouseEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = e.clientX - rect.left + e.currentTarget.scrollLeft;
      const t = Math.max(0, Math.min(duration, x / pxPerSec - leadOffset));
      onSeek(t);
    };

    return (
      <section className="h-[250px] shrink-0 flex flex-col gap-2 px-2 pb-2">
        {/* Upper Time Ruler Strip */}
        <div className="h-9 sp-panel flex items-center overflow-hidden">
          <div className="w-[74px] px-3 text-[11px] font-medium text-zinc-300 h-full flex items-center shrink-0">
            Timeline
          </div>
          <div
            onClick={handleRulerClick}
            className="flex-1 h-full relative overflow-x-auto cursor-pointer flex items-center"
          >
            <div className="relative h-full flex items-center" style={{ width: `${trackWidthPx}px` }}>
              {Array.from({ length: totalCols }).map((_, i) => {
                const sec = i - leadOffset;
                const label =
                  sec < 0 ? `-0:0${Math.abs(sec)}` : `0:${String(sec).padStart(2, '0')}`;
                return (
                  <div
                    key={i}
                    style={{ left: `${i * pxPerSec}px` }}
                    className="absolute top-2 bottom-2 border-l border-white/[0.08] pl-1 flex items-center text-[10px] font-mono text-zinc-500"
                  >
                    {i % 2 === 0 ? label : ''}
                  </div>
                );
              })}

              {/* Project 0:00.00 Pill */}
              <div
                style={{ left: `${leadOffset * pxPerSec}px` }}
                className="absolute px-2 py-0.5 rounded-md bg-white/[0.08] text-zinc-200 font-mono text-[10px]"
              >
                0:00.00
              </div>

              {/* Active Playhead Pill */}
              <div
                style={{ left: `${playheadLeft}px` }}
                className="absolute z-10 -translate-x-1/2 px-2 py-0.5 rounded-md bg-white text-black font-mono text-[10px] font-bold shadow"
              >
                {fmt(currentTime)}
              </div>
            </div>
          </div>
        </div>

        {/* Main Timeline Card */}
        <div className="flex-1 sp-panel flex flex-col overflow-hidden min-h-0">
          {/* Toolbar */}
          <div className="h-10 px-3 border-b border-white/[0.06] flex items-center justify-between gap-2 shrink-0 relative">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-medium text-zinc-300 mr-2">Timeline</span>
              <button
                onClick={() => setTool('select')}
                className={`p-1.5 rounded-lg cursor-pointer ${
                  tool === 'select' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'
                }`}
                title="Select"
              >
                <MousePointer2 className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => {
                  setTool('blade');
                  onBladeAtPlayhead();
                }}
                className={`p-1.5 rounded-lg cursor-pointer ${
                  tool === 'blade' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'
                }`}
                title="Blade"
              >
                <Scissors className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setTool('slip')}
                className={`p-1.5 rounded-lg cursor-pointer ${
                  tool === 'slip' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'
                }`}
                title="Slip"
              >
                <MoveHorizontal className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setTool('retime')}
                className={`p-1.5 rounded-lg cursor-pointer ${
                  tool === 'retime' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'
                }`}
                title="Retime"
              >
                <Gauge className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setSnapping((s) => !s)}
                className={`p-1.5 rounded-lg cursor-pointer ${
                  snapping ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'
                }`}
                title="Link / Snapping"
              >
                <Link2 className="w-3.5 h-3.5" />
              </button>

              <div className="w-px h-4 bg-white/[0.08] mx-1" />

              <button className="p-1.5 rounded-lg text-zinc-400 hover:text-white cursor-pointer" title="Copy">
                <Copy className="w-3.5 h-3.5" />
              </button>
              <button className="p-1.5 rounded-lg text-zinc-400 hover:text-white cursor-pointer" title="Paste">
                <ClipboardPaste className="w-3.5 h-3.5" />
              </button>

              <div className="w-px h-4 bg-white/[0.08] mx-1" />

              <button
                onClick={onRecordVoiceover}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1.5 border cursor-pointer ${
                  isRecordingVoice
                    ? 'bg-rose-600 text-white border-rose-400 animate-pulse'
                    : 'bg-[#2a171b] text-rose-200 border-rose-500/30 hover:bg-rose-500/25'
                }`}
              >
                {isRecordingVoice ? <Square className="w-3 h-3 fill-current" /> : <Mic className="w-3 h-3" />}
                {isRecordingVoice ? 'Stop VO' : 'Voice over'}
              </button>

              <div className="relative">
                <button
                  onClick={() => setShowSpeakMenu((v) => !v)}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1.5 bg-[#221a2d] text-violet-200 border border-violet-500/30 hover:bg-violet-500/25 cursor-pointer"
                >
                  <Speech className="w-3 h-3" />
                  Speak
                </button>
                {showSpeakMenu && (
                  <div className="absolute left-0 bottom-9 z-40 w-72 sp-card shadow-2xl p-3 flex flex-col gap-2.5 text-[11px]">
                    <div className="font-semibold text-white">Speak a line (Kokoro TTS)</div>
                    <textarea
                      rows={2}
                      value={speakText}
                      onChange={(e) => setSpeakText(e.target.value)}
                      className="w-full sp-inset p-2 text-zinc-200 focus:outline-none"
                    />
                    <select
                      value={speakVoice}
                      onChange={(e) => setSpeakVoice(e.target.value)}
                      className="w-full sp-inset px-2 py-1.5 text-zinc-200"
                    >
                      {KOKORO_VOICES.map((g) => (
                        <optgroup key={g.group} label={g.group} className="bg-[#18181d]">
                          {g.voices.map((v) => (
                            <option key={v} value={v}>
                              {v} ({g.group})
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                    <div className="flex items-center justify-between text-zinc-400">
                      <span>Pace ({speakPace.toFixed(1)}×)</span>
                      <input
                        type="range"
                        min={0.6}
                        max={1.8}
                        step={0.1}
                        value={speakPace}
                        onChange={(e) => setSpeakPace(Number(e.target.value))}
                      />
                    </div>
                    <button
                      onClick={() => {
                        onGenerateSpeak(speakText, speakVoice, speakPace);
                        setShowSpeakMenu(false);
                      }}
                      className="py-1.5 rounded-lg bg-white text-black font-semibold cursor-pointer"
                    >
                      Generate & Add
                    </button>
                  </div>
                )}
              </div>

              <button
                onClick={onGenerateSubtitles}
                className="px-2.5 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1.5 bg-[#1b1b21] text-zinc-200 border border-white/[0.08] hover:bg-white/10 cursor-pointer"
              >
                <Captions className="w-3 h-3" />
                Subtitles
              </button>

              <button
                onClick={onOpenAutoAi}
                className="px-2.5 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1.5 bg-[#152820] text-emerald-200 border border-emerald-500/30 hover:bg-emerald-500/20 cursor-pointer"
              >
                <Sparkles className="w-3 h-3" />
                Auto Edit AI
              </button>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setPxPerSec((p) => Math.max(24, p - 8))}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setPxPerSec((p) => Math.min(110, p + 8))}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Tracks Area */}
          <div className="flex-1 flex min-h-0 overflow-hidden">
            {/* Left Track Headers */}
            <div className="w-[74px] shrink-0 border-r border-white/[0.06] flex flex-col text-[11px] text-zinc-400">
              <div className="h-8 px-3 flex items-center gap-1.5 border-b border-white/[0.04]">
                <Camera className="w-3.5 h-3.5" />
              </div>
              <div className="flex-1 px-3 flex items-center gap-1.5 border-b border-white/[0.04]">
                <MousePointer2 className="w-3.5 h-3.5" />
              </div>
              <div className="h-8 px-3 flex items-center gap-1.5 border-b border-white/[0.04]">
                <Film className="w-3.5 h-3.5" />
                <span>1</span>
              </div>
              <div className="h-8 px-3 flex items-center gap-1.5">
                <AudioLines className="w-3.5 h-3.5" />
                <span>1</span>
              </div>
            </div>

            {/* Right Track Lanes */}
            <div className="flex-1 overflow-x-auto relative" onClick={handleRulerClick}>
              <div className="h-full flex flex-col relative" style={{ width: `${trackWidthPx}px` }}>
                {/* Hatched pre-roll region (-0:02 to 0:00) */}
                <div
                  style={{ left: 0, width: `${leadOffset * pxPerSec}px` }}
                  className="absolute top-0 bottom-0 timeline-hatch border-r border-white/15 pointer-events-none"
                />

                {/* Playhead line */}
                <div
                  style={{ left: `${playheadLeft}px` }}
                  className="absolute top-0 bottom-0 w-[1.5px] bg-white z-20 pointer-events-none"
                />

                {/* Camera Lane */}
                <div className="h-8 border-b border-white/[0.04] relative flex items-center">
                  {cameraKeyframes.map((kf) => (
                    <div
                      key={kf.id}
                      style={{
                        left: `${(kf.start + leadOffset) * pxPerSec}px`,
                        width: `${Math.max(26, (kf.end - kf.start) * pxPerSec)}px`,
                      }}
                      className="absolute h-5 rounded bg-amber-500/25 border border-amber-400/50 px-1.5 flex items-center text-[10px] text-amber-200 truncate"
                    >
                      {kf.zoom.toFixed(1)}×
                    </div>
                  ))}
                </div>

                {/* Cursor & Linked Window Action Lane (ScreenPlay signature sky-blue pill + mint blocks) */}
                <div className="flex-1 border-b border-white/[0.04] relative flex flex-col justify-center gap-1">
                  <div className="relative h-7 flex items-center">
                    {/* Mint green start block */}
                    <div
                      style={{ left: `${leadOffset * pxPerSec}px` }}
                      className="absolute w-7 h-7 rounded-lg bg-[#38d98b] text-black flex items-center justify-center shadow"
                    >
                      <AppWindow className="w-3.5 h-3.5" />
                    </div>

                    {cursorActions.map((ca) => (
                      <button
                        key={ca.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectCursor(ca.id);
                        }}
                        style={{
                          left: `${(ca.start + leadOffset + 0.55) * pxPerSec}px`,
                          width: `${Math.max(130, ca.length * pxPerSec)}px`,
                        }}
                        className={`absolute h-7 rounded-full px-2 flex items-center gap-1 cursor-pointer transition ${
                          selectedCursorId === ca.id
                            ? 'bg-[#55a8c9] ring-2 ring-white'
                            : 'bg-[#4896b5] hover:bg-[#55a8c9]'
                        }`}
                      >
                        <span className="w-4 h-4 rounded-full bg-white/90 text-black text-[9px] font-bold flex items-center justify-center">
                          I
                        </span>
                        <span className="w-4 h-4 rounded-full bg-violet-500 text-white text-[9px] font-bold flex items-center justify-center">
                          @
                        </span>
                        <span className="w-4 h-4 rounded-full bg-emerald-400 text-black text-[9px] font-bold flex items-center justify-center">
                          M
                        </span>
                        <span className="w-4 h-4 rounded-full bg-amber-300 text-black text-[9px] font-bold flex items-center justify-center">
                          N
                        </span>
                        <span className="w-4 h-4 rounded-full bg-sky-300 text-black text-[9px] font-bold flex items-center justify-center">
                          F
                        </span>
                        <span className="ml-auto text-[10px] font-semibold text-black/80 pr-1">
                          {ca.type}
                        </span>
                      </button>
                    ))}
                  </div>

                  {/* Linked mint green window blocks underneath */}
                  <div className="relative h-6 flex items-center">
                    {windows.map((w, idx) => (
                      <button
                        key={w.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectWindow(w.id);
                        }}
                        style={{
                          left: `${(leadOffset + 0.65 + idx * 0.65) * pxPerSec}px`,
                        }}
                        className={`absolute w-7 h-6 rounded-md bg-[#38d98b] text-black flex items-center justify-center cursor-pointer ${
                          selectedWindowId === w.id ? 'ring-2 ring-white' : ''
                        }`}
                        title={w.title}
                      >
                        <AppWindow className="w-3.5 h-3.5" />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Window/Video Track 1 */}
                <div className="h-8 border-b border-white/[0.04] relative flex items-center">
                  <div
                    style={{ left: `${leadOffset * pxPerSec}px`, width: `${duration * pxPerSec}px` }}
                    className="h-5 rounded bg-white/[0.05] timeline-hatch border border-white/[0.08] flex items-center px-1.5 text-[10px] text-zinc-400"
                  >
                    Scene 1
                  </div>
                </div>

                {/* Audio Track 1 */}
                <div className="h-8 relative flex items-center">
                  {audioClips.map((a) => (
                    <div
                      key={a.id}
                      style={{
                        left: `${(a.start + leadOffset) * pxPerSec}px`,
                        width: `${Math.max(44, a.duration * pxPerSec)}px`,
                      }}
                      className="absolute h-5 rounded-md bg-violet-500/25 border border-violet-400/50 px-2 flex items-center text-[10px] text-violet-200 truncate"
                    >
                      {a.title}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }
);
