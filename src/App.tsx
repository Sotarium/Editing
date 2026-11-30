import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  Video,
  Upload,
  Download,
  ZoomIn,
  Scissors,
  Sliders,
  Bot,
  Trash2,
  Plus,
  Sparkles,
  Square,
} from 'lucide-react';
import { AspectRatio, CanvasSettings, CutSegment, ZoomKeyframe } from './types';
import { BACKGROUNDS } from './presets';
import { AutoEditPanel } from './components/AutoEditPanel';

export function App() {
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [activeTab, setActiveTab] = useState<'style' | 'ai'>('style');
  const [isExporting, setIsExporting] = useState(false);

  const [settings, setSettings] = useState<CanvasSettings>({
    background: BACKGROUNDS[0].css,
    padding: 40,
    borderRadius: 16,
    shadow: 35,
    aspectRatio: '16:9',
    cursorHighlight: true,
    cursorSize: 28,
    playbackRate: 1,
  });

  const [keyframes, setKeyframes] = useState<ZoomKeyframe[]>([]);
  const [cuts, setCuts] = useState<CutSegment[]>([]);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = settings.playbackRate;
    }
  }, [settings.playbackRate]);

  const activeKeyframe = keyframes.find(
    (k) => currentTime >= k.startTime && currentTime <= k.endTime
  );

  const currentZoom = activeKeyframe ? activeKeyframe.zoom : 1;
  const currentPanX = activeKeyframe ? activeKeyframe.panX : 50;
  const currentPanY = activeKeyframe ? activeKeyframe.panY : 50;

  const handleStartRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({
        video: { frameRate: 60 },
        audio: true,
      });
      recordedChunksRef.current = [];
      const recorder = new MediaRecorder(stream, { mimeType: 'video/webm;codecs=vp9' });
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) recordedChunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        setVideoUrl(url);
        setIsRecording(false);
        stream.getTracks().forEach((t) => t.stop());
      };
      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
    } catch {
      setIsRecording(false);
    }
  };

  const handleStopRecording = () => {
    mediaRecorderRef.current?.stop();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setVideoUrl(url);
    setCurrentTime(0);
    setIsPlaying(false);
  };

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play();
      setIsPlaying(true);
    } else {
      v.pause();
      setIsPlaying(false);
    }
  };

  const handleTimeUpdate = () => {
    const v = videoRef.current;
    if (!v) return;
    const t = v.currentTime;
    const inCut = cuts.find((c) => t >= c.startTime && t < c.endTime);
    if (inCut && !v.paused) {
      v.currentTime = inCut.endTime;
      setCurrentTime(inCut.endTime);
      return;
    }
    setCurrentTime(t);
  };

  const addZoomKeyframe = () => {
    const start = Number(currentTime.toFixed(2));
    const end = Number(Math.min(duration || 10, start + 2.5).toFixed(2));
    setKeyframes((prev) => [
      ...prev,
      {
        id: `kf-${Date.now()}`,
        startTime: start,
        endTime: end,
        zoom: 1.6,
        panX: 50,
        panY: 50,
        easing: 'smooth',
      },
    ]);
  };

  const addCutSegment = () => {
    const start = Number(currentTime.toFixed(2));
    const end = Number(Math.min(duration || 10, start + 1.5).toFixed(2));
    setCuts((prev) => [
      ...prev,
      { id: `cut-${Date.now()}`, startTime: start, endTime: end, label: 'Cut' },
    ]);
  };

  const handleExport = async () => {
    if (!videoUrl) return;
    setIsExporting(true);
    try {
      const a = document.createElement('a');
      a.href = videoUrl;
      a.download = `screenplay-export-${Date.now()}.webm`;
      a.click();
    } finally {
      setIsExporting(false);
    }
  };

  const aspectClass =
    settings.aspectRatio === '16:9'
      ? 'aspect-video'
      : settings.aspectRatio === '9:16'
      ? 'aspect-[9/16] max-h-[52vh]'
      : settings.aspectRatio === '1:1'
      ? 'aspect-square max-h-[52vh]'
      : 'aspect-[4/3]';

  return (
    <div className="h-screen w-screen flex flex-col bg-[#0a0a0c] text-zinc-100 select-none">
      {/* Top Bar */}
      <header className="h-13 px-4 border-b border-zinc-800/80 bg-[#0d0d10] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center shadow-lg shadow-violet-500/20">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-semibold tracking-tight text-sm text-white">ScreenPlay</span>
            <span className="text-[11px] text-zinc-500 hidden sm:inline">make your screen perform</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {!isRecording ? (
            <button
              onClick={handleStartRecording}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-xs font-medium text-white transition cursor-pointer"
            >
              <Video className="w-3.5 h-3.5" />
              Record Screen
            </button>
          ) : (
            <button
              onClick={handleStopRecording}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500 animate-pulse text-xs font-medium text-white cursor-pointer"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              Stop Recording
            </button>
          )}

          <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-zinc-200 transition cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            Import Video
            <input type="file" accept="video/*" onChange={handleFileUpload} className="hidden" />
          </label>

          <button
            onClick={handleExport}
            disabled={!videoUrl || isExporting}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-40 text-xs font-medium text-white transition cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Export
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex-1 flex min-h-0">
        {/* Stage */}
        <main className="flex-1 flex items-center justify-center p-6 bg-[#070709] relative overflow-hidden">
          <div
            className={`w-full max-w-4xl ${aspectClass} rounded-xl flex items-center justify-center transition-all duration-300 overflow-hidden`}
            style={{
              background: settings.background,
              padding: `${settings.padding}px`,
            }}
          >
            <div
              className="w-full h-full overflow-hidden bg-black relative flex items-center justify-center"
              style={{
                borderRadius: `${settings.borderRadius}px`,
                boxShadow: `0 ${settings.shadow * 0.6}px ${settings.shadow * 1.4}px rgba(0,0,0,0.65)`,
              }}
            >
              {videoUrl ? (
                <video
                  ref={videoRef}
                  src={videoUrl}
                  onTimeUpdate={handleTimeUpdate}
                  onLoadedMetadata={(e) => setDuration(e.currentTarget.duration)}
                  onEnded={() => setIsPlaying(false)}
                  className="w-full h-full object-contain transition-transform duration-500 ease-out"
                  style={{
                    transform: `scale(${currentZoom})`,
                    transformOrigin: `${currentPanX}% ${currentPanY}%`,
                  }}
                />
              ) : (
                <div className="flex flex-col items-center gap-3 text-zinc-500">
                  <Video className="w-10 h-10 text-zinc-700" />
                  <p className="text-xs">Record your screen or import a video to start performing</p>
                </div>
              )}
            </div>
          </div>
        </main>

        {/* Right Inspector */}
        <aside className="w-80 border-l border-zinc-800/80 bg-[#0d0d10] flex flex-col shrink-0">
          <div className="grid grid-cols-2 border-b border-zinc-800/80 p-1 gap-1">
            <button
              onClick={() => setActiveTab('style')}
              className={`flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-medium transition cursor-pointer ${
                activeTab === 'style' ? 'bg-zinc-800 text-white' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              Style
            </button>
            <button
              onClick={() => setActiveTab('ai')}
              className={`flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-medium transition cursor-pointer ${
                activeTab === 'ai' ? 'bg-violet-600/20 text-violet-300 border border-violet-500/30' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Bot className="w-3.5 h-3.5" />
              Auto Edit AI
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {activeTab === 'style' ? (
              <div className="flex flex-col gap-5 text-xs">
                <div>
                  <span className="text-zinc-400 font-medium block mb-2">Background</span>
                  <div className="grid grid-cols-3 gap-2">
                    {BACKGROUNDS.map((bg) => (
                      <button
                        key={bg.id}
                        onClick={() => setSettings((s) => ({ ...s, background: bg.css }))}
                        className={`h-10 rounded-lg border transition cursor-pointer ${
                          settings.background === bg.css ? 'border-violet-400 ring-2 ring-violet-500/30' : 'border-zinc-800'
                        }`}
                        style={{ background: bg.css }}
                        title={bg.name}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <span className="text-zinc-400 font-medium block mb-2">Aspect Ratio</span>
                  <div className="grid grid-cols-4 gap-1.5">
                    {(['16:9', '9:16', '1:1', '4:3'] as AspectRatio[]).map((ar) => (
                      <button
                        key={ar}
                        onClick={() => setSettings((s) => ({ ...s, aspectRatio: ar }))}
                        className={`py-1.5 rounded-md border text-[11px] font-medium cursor-pointer ${
                          settings.aspectRatio === ar
                            ? 'bg-violet-600/20 border-violet-500 text-violet-200'
                            : 'bg-zinc-900 border-zinc-800 text-zinc-400'
                        }`}
                      >
                        {ar}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <label className="flex flex-col gap-1">
                    <div className="flex justify-between text-zinc-400">
                      <span>Padding</span>
                      <span>{settings.padding}px</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={96}
                      value={settings.padding}
                      onChange={(e) => setSettings((s) => ({ ...s, padding: Number(e.target.value) }))}
                      className="accent-violet-500"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <div className="flex justify-between text-zinc-400">
                      <span>Corner Radius</span>
                      <span>{settings.borderRadius}px</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={40}
                      value={settings.borderRadius}
                      onChange={(e) => setSettings((s) => ({ ...s, borderRadius: Number(e.target.value) }))}
                      className="accent-violet-500"
                    />
                  </label>

                  <label className="flex flex-col gap-1">
                    <div className="flex justify-between text-zinc-400">
                      <span>Shadow</span>
                      <span>{settings.shadow}%</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={80}
                      value={settings.shadow}
                      onChange={(e) => setSettings((s) => ({ ...s, shadow: Number(e.target.value) }))}
                      className="accent-violet-500"
                    />
                  </label>
                </div>
              </div>
            ) : (
              <AutoEditPanel
                duration={duration}
                onApplyDirectives={(newKfs, newCuts) => {
                  setKeyframes(newKfs);
                  setCuts(newCuts);
                }}
              />
            )}
          </div>
        </aside>
      </div>

      {/* Bottom Timeline */}
      <footer className="h-44 border-t border-zinc-800/80 bg-[#0d0d10] flex flex-col shrink-0">
        <div className="h-10 px-4 border-b border-zinc-800/60 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={togglePlay}
              disabled={!videoUrl}
              className="w-7 h-7 rounded-md bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center text-white disabled:opacity-40 cursor-pointer"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <span className="text-xs font-mono text-zinc-400">
              {currentTime.toFixed(1)}s / {duration.toFixed(1)}s
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={addZoomKeyframe}
              disabled={!videoUrl}
              className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-200 disabled:opacity-40 cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              <ZoomIn className="w-3 h-3 text-violet-400" />
              Add Zoom
            </button>
            <button
              onClick={addCutSegment}
              disabled={!videoUrl}
              className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-zinc-800 hover:bg-zinc-700 text-xs text-zinc-200 disabled:opacity-40 cursor-pointer"
            >
              <Scissors className="w-3 h-3 text-rose-400" />
              Add Cut
            </button>
          </div>
        </div>

        <div className="flex-1 p-3 flex flex-col gap-2 overflow-y-auto">
          <input
            type="range"
            min={0}
            max={duration || 10}
            step={0.05}
            value={currentTime}
            onChange={(e) => {
              const t = Number(e.target.value);
              setCurrentTime(t);
              if (videoRef.current) videoRef.current.currentTime = t;
            }}
            className="w-full accent-violet-500 cursor-pointer"
          />

          <div className="flex flex-wrap gap-1.5">
            {keyframes.map((kf) => (
              <div
                key={kf.id}
                className="flex items-center gap-1.5 px-2 py-1 rounded bg-violet-500/15 border border-violet-500/30 text-[11px] text-violet-200"
              >
                <ZoomIn className="w-3 h-3" />
                <span>
                  {kf.startTime}s–{kf.endTime}s ({kf.zoom}x)
                </span>
                <button
                  onClick={() => setKeyframes((prev) => prev.filter((x) => x.id !== kf.id))}
                  className="text-zinc-400 hover:text-rose-400 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
            {cuts.map((c) => (
              <div
                key={c.id}
                className="flex items-center gap-1.5 px-2 py-1 rounded bg-rose-500/15 border border-rose-500/30 text-[11px] text-rose-200"
              >
                <Scissors className="w-3 h-3" />
                <span>
                  Cut {c.startTime}s–{c.endTime}s
                </span>
                <button
                  onClick={() => setCuts((prev) => prev.filter((x) => x.id !== c.id))}
                  className="text-zinc-400 hover:text-rose-400 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
