import React, { useState } from 'react';
import {
  MousePointer2,
  Scissors,
  MoveHorizontal,
  Gauge,
  Magnet,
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

export const TimelinePanel: React.FC<TimelinePanelProps> = ({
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
  const [pxPerSec, setPxPerSec] = useState(46);
  const [showSpeakMenu, setShowSpeakMenu] = useState(false);
  const [speakText, setSpeakText] = useState('ScreenPlay turns raw footage into cinematic window motion.');
  const [speakVoice, setSpeakVoice] = useState('Heart');
  const [speakPace, setSpeakPace] = useState(1.0);

  const fmt = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = (s % 60).toFixed(2).padStart(5, '0');
    return `${mins}:${secs}`;
  };

  const trackWidthPx = Math.max(700, (duration + 6) * pxPerSec);
  const playheadLeft = Math.max(0, currentTime * pxPerSec);

  const handleRulerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const t = Math.max(0, Math.min(duration, x / pxPerSec));
    onSeek(t);
  };

  return (
    <section className="h-[245px] shrink-0 flex flex-col gap-1.5 px-2 pb-2">
      {/* Upper Time Ruler Strip */}
      <div className="h-9 rounded-xl bg-[#121317] border border-[#272932] flex items-center overflow-hidden">
        <div className="w-24 px-3 text-[11px] font-medium text-zinc-300 border-r border-[#272932] h-full flex items-center shrink-0">
          Timeline
        </div>
        <div
          onClick={handleRulerClick}
          className="flex-1 h-full relative overflow-x-auto cursor-pointer flex items-center"
        >
          <div className="relative h-full flex items-center" style={{ width: `${trackWidthPx}px` }}>
            {Array.from({ length: Math.ceil(duration + 4) }).map((_, sec) => (
              <div
                key={sec}
                style={{ left: `${sec * pxPerSec}px` }}
                className="absolute top-0 bottom-0 border-l border-white/10 pl-1 flex items-center text-[10px] font-mono text-zinc-500"
              >
                0:{String(sec).padStart(2, '0')}
              </div>
            ))}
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
      <div className="flex-1 rounded-xl bg-[#121317] border border-[#272932] flex flex-col overflow-hidden min-h-0">
        {/* Timeline Toolbar */}
        <div className="h-10 px-3 border-b border-[#272932] flex items-center justify-between gap-2 shrink-0 relative">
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
              title="Blade (split at playhead)"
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
              title="Snapping"
            >
              <Magnet className="w-3.5 h-3.5" />
            </button>

            <div className="w-px h-4 bg-[#272932] mx-1" />

            <button className="p-1.5 rounded-lg text-zinc-400 hover:text-white cursor-pointer" title="Copy">
              <Copy className="w-3.5 h-3.5" />
            </button>
            <button className="p-1.5 rounded-lg text-zinc-400 hover:text-white cursor-pointer" title="Paste">
              <ClipboardPaste className="w-3.5 h-3.5" />
            </button>

            <div className="w-px h-4 bg-[#272932] mx-1" />

            <button
              onClick={onRecordVoiceover}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1.5 border cursor-pointer ${
                isRecordingVoice
                  ? 'bg-rose-600 text-white border-rose-400 animate-pulse'
                  : 'bg-rose-500/15 text-rose-200 border-rose-500/30 hover:bg-rose-500/25'
              }`}
            >
              {isRecordingVoice ? <Square className="w-3 h-3 fill-current" /> : <Mic className="w-3 h-3" />}
              {isRecordingVoice ? 'Stop VO' : 'Voice over'}
            </button>

            <div className="relative">
              <button
                onClick={() => setShowSpeakMenu((v) => !v)}
                className="px-2.5 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1.5 bg-violet-500/15 text-violet-200 border border-violet-500/30 hover:bg-violet-500/25 cursor-pointer"
              >
                <Speech className="w-3 h-3" />
                Speak
              </button>
              {showSpeakMenu && (
                <div className="absolute left-0 bottom-9 z-40 w-72 rounded-xl bg-[#191b20] border border-[#2d303a] shadow-2xl p-3 flex flex-col gap-2.5 text-[11px]">
                  <div className="font-semibold text-white">Speak a line (Kokoro TTS)</div>
                  <textarea
                    rows={2}
                    value={speakText}
                    onChange={(e) => setSpeakText(e.target.value)}
                    className="w-full rounded-lg bg-[#121317] border border-[#272932] p-2 text-zinc-200 focus:outline-none"
                  />
                  <select
                    value={speakVoice}
                    onChange={(e) => setSpeakVoice(e.target.value)}
                    className="w-full rounded-lg bg-[#121317] border border-[#272932] px-2 py-1.5 text-zinc-200"
                  >
                    {KOKORO_VOICES.map((g) => (
                      <optgroup key={g.group} label={g.group}>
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
                    Generate & Add to Audio Track
                  </button>
                </div>
              )}
            </div>

            <button
              onClick={onGenerateSubtitles}
              className="px-2.5 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1.5 bg-[#191b20] text-zinc-200 border border-[#272932] hover:bg-[#272932] cursor-pointer"
            >
              <Captions className="w-3 h-3" />
              Subtitles
            </button>

            <button
              onClick={onOpenAutoAi}
              className="px-2.5 py-1 rounded-lg text-[11px] font-medium flex items-center gap-1.5 bg-emerald-500/15 text-emerald-200 border border-emerald-500/30 hover:bg-emerald-500/25 cursor-pointer"
            >
              <Sparkles className="w-3 h-3" />
              Auto Edit AI
            </button>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setPxPerSec((p) => Math.max(20, p - 8))}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white cursor-pointer"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setPxPerSec((p) => Math.min(120, p + 8))}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Tracks Area */}
        <div className="flex-1 flex min-h-0 overflow-hidden">
          {/* Track Headers */}
          <div className="w-24 shrink-0 border-r border-[#272932] flex flex-col text-[11px] text-zinc-400">
            <div className="flex-1 px-3 flex items-center gap-2 border-b border-[#272932]/50">
              <Camera className="w-3.5 h-3.5" />
            </div>
            <div className="flex-1 px-3 flex items-center gap-2 border-b border-[#272932]/50">
              <MousePointer2 className="w-3.5 h-3.5" />
            </div>
            <div className="flex-1 px-3 flex items-center gap-2 border-b border-[#272932]/50">
              <Film className="w-3.5 h-3.5" />
              <span>1</span>
            </div>
            <div className="flex-1 px-3 flex items-center gap-2">
              <AudioLines className="w-3.5 h-3.5" />
              <span>1</span>
            </div>
          </div>

          {/* Track Lanes */}
          <div className="flex-1 overflow-x-auto relative" onClick={handleRulerClick}>
            <div className="h-full flex flex-col relative" style={{ width: `${trackWidthPx}px` }}>
              {/* Playhead line */}
              <div
                style={{ left: `${playheadLeft}px` }}
                className="absolute top-0 bottom-0 w-[2px] bg-white z-20 pointer-events-none"
              />

              {/* Camera Track */}
              <div className="flex-1 border-b border-[#272932]/50 relative flex items-center">
                {cameraKeyframes.map((kf) => (
                  <div
                    key={kf.id}
                    style={{
                      left: `${kf.start * pxPerSec}px`,
                      width: `${Math.max(24, (kf.end - kf.start) * pxPerSec)}px`,
                    }}
                    className="absolute h-6 rounded-md bg-amber-500/25 border border-amber-400/50 px-1.5 flex items-center text-[10px] text-amber-200 truncate"
                  >
                    {kf.zoom.toFixed(1)}×
                  </div>
                ))}
              </div>

              {/* Cursor / Action Track */}
              <div className="flex-1 border-b border-[#272932]/50 relative flex items-center">
                {cursorActions.map((ca) => (
                  <button
                    key={ca.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectCursor(ca.id);
                    }}
                    style={{
                      left: `${ca.start * pxPerSec}px`,
                      width: `${Math.max(54, ca.length * pxPerSec)}px`,
                    }}
                    className={`absolute h-7 rounded-full px-2.5 flex items-center gap-1.5 text-[10px] font-medium cursor-pointer transition ${
                      selectedCursorId === ca.id
                        ? 'bg-[#56b4d3] text-black ring-2 ring-white'
                        : 'bg-[#469ab8] text-black hover:bg-[#56b4d3]'
                    }`}
                  >
                    <MousePointer2 className="w-3 h-3 shrink-0" />
                    <span className="truncate">{ca.type}</span>
                  </button>
                ))}
              </div>

              {/* Video / Window Track */}
              <div className="flex-1 border-b border-[#272932]/50 relative flex items-center">
                <div
                  style={{ left: `${duration * pxPerSec}px`, right: 0 }}
                  className="absolute top-0 bottom-0 timeline-hatch pointer-events-none"
                />
                {windows.map((w, idx) => (
                  <button
                    key={w.id}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectWindow(w.id);
                    }}
                    style={{
                      left: `${(w.startTime + idx * 0.15) * pxPerSec}px`,
                      width: `${Math.max(46, Math.min(110, (w.endTime - w.startTime) * 14))}px`,
                    }}
                    className={`absolute h-6 rounded-md px-2 flex items-center gap-1 text-[10px] font-semibold cursor-pointer ${
                      selectedWindowId === w.id
                        ? 'bg-[#3ce699] text-black ring-2 ring-white'
                        : 'bg-[#2dd488] text-black hover:bg-[#3ce699]'
                    }`}
                  >
                    <span className="truncate">{w.title}</span>
                  </button>
                ))}
              </div>

              {/* Audio Track */}
              <div className="flex-1 relative flex items-center">
                <div
                  style={{ left: `${duration * pxPerSec}px`, right: 0 }}
                  className="absolute top-0 bottom-0 timeline-hatch pointer-events-none"
                />
                {audioClips.map((a) => (
                  <div
                    key={a.id}
                    style={{
                      left: `${a.start * pxPerSec}px`,
                      width: `${Math.max(40, a.duration * pxPerSec)}px`,
                    }}
                    className="absolute h-6 rounded-md bg-violet-500/25 border border-violet-400/50 px-2 flex items-center text-[10px] text-violet-200 truncate"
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
};
