import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  HelpCircle,
  Undo2,
  Redo2,
  FolderOpen,
  Settings,
  Palette,
  Camera,
  Clapperboard,
  ChevronDown,
  ChevronRight,
  FolderPlus,
  ClipboardPaste,
  Disc,
  Plus,
  MousePointer2,
  Hand,
  ZoomIn,
  Sparkles,
  SquareDashed,
  Play,
  Pause,
  Repeat,
  Volume2,
  VolumeX,
  Minus,
  Maximize2,
  Focus,
  Check,
  Monitor,
  Code2,
  MessageSquare,
  FileText,
  Layers,
  Bell,
  Video,
  AppWindow,
  RotateCw,
  Upload,
} from 'lucide-react';
import {
  createInitialProject,
  createRetroTemplateProject,
  createWindowPreset,
  DESKTOP_SIZE_PRESETS,
  EDITOR_THEMES,
} from './presets';
import {
  CursorActionType,
  EditorThemeId,
  MotionMode,
  ScreenPlayProject,
  ShotDirective,
  WindowType,
} from './types';
import { StageWindowView } from './components/StageWindowView';
import { RightInspector } from './components/RightInspector';
import { TimelinePanel } from './components/TimelinePanel';
import { ProjectsModal, ProjectSettingsModal, RenderModal, TourModal } from './components/Modals';
import { playSfx } from './utils/sfx';

const STORAGE_KEY = 'screenplay_local_projects_v4';

export function App() {
  const [projects, setProjects] = useState<ScreenPlayProject[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [createInitialProject()];
  });

  const [activeId, setActiveId] = useState<string>(() => projects[0].id);
  const project = projects.find((p) => p.id === activeId) || projects[0];

  const [history, setHistory] = useState<ScreenPlayProject[]>([]);
  const [redoStack, setRedoStack] = useState<ScreenPlayProject[]>([]);
  const [savedState, setSavedState] = useState<'Saved' | 'Unsaved'>('Saved');

  const [editorTheme, setEditorTheme] = useState<EditorThemeId>('Graphite');
  const [motionMode, setMotionMode] = useState<MotionMode>('Full');
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const [showSizeMenu, setShowSizeMenu] = useState(false);

  const [showTour, setShowTour] = useState(false);
  const [tourStep, setTourStep] = useState(0);
  const [showProjectsModal, setShowProjectsModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showRenderModal, setShowRenderModal] = useState(false);

  const [inspectorMode, setInspectorMode] = useState<'canvas' | 'window' | 'cursor' | 'ai'>('canvas');
  const [selectedWindowId, setSelectedWindowId] = useState<string | null>(null);
  const [selectedCursorId, setSelectedCursorId] = useState<string | null>(null);

  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loop, setLoop] = useState(true);
  const [muted, setMuted] = useState(false);

  const [stageTool, setStageTool] = useState<'select' | 'pan' | 'zoom'>('select');
  const [cameraViewOn, setCameraViewOn] = useState(true);
  const [compEffectsOn, setCompEffectsOn] = useState(true);
  const [cameraBoundsShown, setCameraBoundsShown] = useState(true);
  const [stageScalePct, setStageScalePct] = useState(100);
  const [isolateSelected, setIsolateSelected] = useState(false);
  const [previewQuality, setPreviewQuality] = useState<'Full' | '1/2' | '1/4'>('1/4');
  const [everyFrame, setEveryFrame] = useState(true);

  const [showAddWindowMenu, setShowAddWindowMenu] = useState(false);
  const [showAddCursorMenu, setShowAddCursorMenu] = useState(false);
  const [poolOpen, setPoolOpen] = useState(true);
  const [powerBinOpen, setPowerBinOpen] = useState(true);

  const [isRecordingScreen, setIsRecordingScreen] = useState(false);
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [rendering, setRendering] = useState(false);
  const [renderProgress, setRenderProgress] = useState(0);
  const [activeOverlayText, setActiveOverlayText] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const screenRecorderRef = useRef<MediaRecorder | null>(null);
  const voiceRecorderRef = useRef<MediaRecorder | null>(null);

  const theme = EDITOR_THEMES[editorTheme];

  const updateProject = useCallback(
    (updater: (prev: ScreenPlayProject) => ScreenPlayProject, recordUndo = true) => {
      setSavedState('Unsaved');
      setProjects((prevList) =>
        prevList.map((p) => {
          if (p.id !== activeId) return p;
          if (recordUndo) {
            setHistory((h) => [...h.slice(-20), p]);
            setRedoStack([]);
          }
          return { ...updater(p), updatedAt: new Date().toISOString() };
        })
      );
    },
    [activeId]
  );

  // Debounced auto-save (1500ms) so UI interactions never stutter
  useEffect(() => {
    const t = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
        setSavedState('Saved');
      } catch {
        // ignore quota errors
      }
    }, 1500);
    return () => clearTimeout(t);
  }, [projects]);

  // Smooth playback loop throttled to ~24-30fps state updates (zero lag)
  useEffect(() => {
    if (!isPlaying) return;
    let lastTick = performance.now();
    let lastEmit = lastTick;
    let accTime = currentTime;
    let raf = 0;

    const tick = (now: number) => {
      const dt = (now - lastTick) / 1000;
      lastTick = now;
      accTime += dt;
      if (accTime >= project.duration) {
        if (loop) accTime = 0;
        else {
          setCurrentTime(project.duration);
          setIsPlaying(false);
          return;
        }
      }
      if (now - lastEmit >= 40) {
        lastEmit = now;
        setCurrentTime(accTime);
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [isPlaying, loop, project.duration]);

  const handleUndo = () => {
    if (history.length === 0) return;
    const prev = history[history.length - 1];
    setHistory((h) => h.slice(0, -1));
    setRedoStack((r) => [...r, project]);
    setProjects((list) => list.map((p) => (p.id === project.id ? prev : p)));
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setRedoStack((r) => r.slice(0, -1));
    setHistory((h) => [...h, project]);
    setProjects((list) => list.map((p) => (p.id === project.id ? next : p)));
  };

  const addWindow = (type: WindowType) => {
    const win = createWindowPreset(type, project.windows.length + 1, 0);
    updateProject((p) => ({
      ...p,
      windows: [...p.windows, win],
      mediaPool: [
        ...p.mediaPool,
        {
          id: `mp-${Date.now()}`,
          name: `${win.title} take`,
          category: 'Recordings',
          kind: 'scene',
          duration: 3,
          windowType: type,
          onTimeline: true,
        },
      ],
    }));
    setSelectedWindowId(win.id);
    setInspectorMode('window');
    setShowAddWindowMenu(false);
    if (!muted && project.settings.sfxEnabled && project.settings.sfxEvents.windowOpen) {
      playSfx('open');
    }
  };

  const addCursorAction = (type: CursorActionType) => {
    const act = {
      id: `cur-${Date.now()}`,
      type,
      start: Number(currentTime.toFixed(2)),
      length: 2.5,
      shape: 'Ellipse' as const,
      easePct: 25,
      centerX: 50,
      centerY: 50,
      width: 22,
      height: 14,
      rotation: 0,
      cursorGlyph: 'Default' as const,
      travelAuto: 0.25,
      approachPreset: 'Smooth' as const,
      inPct: 65,
      outPct: 65,
      cubicBezier: 'cubic-bezier(0.65, 0, 0.35, 1)',
    };
    updateProject((p) => ({ ...p, cursorActions: [...p.cursorActions, act] }));
    setSelectedCursorId(act.id);
    setInspectorMode('cursor');
    setShowAddCursorMenu(false);
    if (!muted && project.settings.sfxEnabled && project.settings.sfxEvents.mouseClick) {
      playSfx('click');
    }
  };

  const handleImportMediaFiles = (files: FileList | null, category: 'Imported' | 'Power Bin' = 'Imported') => {
    if (!files) return;
    Array.from(files).forEach((file) => {
      const url = URL.createObjectURL(file);
      const isVideo = file.type.startsWith('video');
      const isAudio = file.type.startsWith('audio');
      const kind = isVideo ? 'video' : isAudio ? 'audio' : 'image';

      updateProject((p) => {
        const poolItem = {
          id: `mp-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          name: file.name,
          category,
          kind: kind as 'video' | 'image' | 'audio',
          duration: 5,
          url,
          onTimeline: !isAudio,
        };

        if (isAudio) {
          return {
            ...p,
            mediaPool: [...p.mediaPool, poolItem],
            audioClips: [
              ...p.audioClips,
              { id: `aud-${Date.now()}`, title: file.name, kind: 'music', start: currentTime, duration: 5, url },
            ],
          };
        }

        const win = createWindowPreset('media', p.windows.length + 1, 0);
        win.title = file.name;
        win.media = { url, kind: isVideo ? 'video' : 'image', name: file.name };
        const auto16x9 = p.windows.length === 0 && isVideo;
        return {
          ...p,
          canvas: auto16x9
            ? { ...p.canvas, presetLabel: '16:9 — 1920×1080', width: 1920, height: 1080 }
            : p.canvas,
          mediaPool: [...p.mediaPool, poolItem],
          windows: [...p.windows, win],
        };
      });
    });
  };

  const handleRecordScreen = async () => {
    if (isRecordingScreen) {
      screenRecorderRef.current?.stop();
      setIsRecordingScreen(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 60 }, audio: true });
      const chunks: Blob[] = [];
      const rec = new MediaRecorder(stream);
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: 'video/webm' });
        const url = URL.createObjectURL(blob);
        const win = createWindowPreset('media', project.windows.length + 1, 0);
        win.title = 'Screen Recording';
        win.media = { url, kind: 'video', name: 'Screen Recording.webm' };
        updateProject((p) => ({
          ...p,
          windows: [...p.windows, win],
          mediaPool: [
            ...p.mediaPool,
            {
              id: `mp-${Date.now()}`,
              name: 'Screen Recording.webm',
              category: 'Recordings',
              kind: 'video',
              duration: 6,
              url,
              onTimeline: true,
            },
          ],
        }));
        setSelectedWindowId(win.id);
        setInspectorMode('window');
      };
      screenRecorderRef.current = rec;
      rec.start();
      setIsRecordingScreen(true);
    } catch {
      setIsRecordingScreen(false);
    }
  };

  const handleRecordVoiceover = useCallback(async () => {
    if (isRecordingVoice) {
      voiceRecorderRef.current?.stop();
      setIsRecordingVoice(false);
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks: Blob[] = [];
      const rec = new MediaRecorder(stream);
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunks, { type: 'audio/webm' });
        const url = URL.createObjectURL(blob);
        updateProject((p) => ({
          ...p,
          audioClips: [
            ...p.audioClips,
            { id: `vo-${Date.now()}`, title: 'Voice over', kind: 'voiceover', start: currentTime, duration: 3.5, url },
          ],
        }));
      };
      voiceRecorderRef.current = rec;
      rec.start();
      setIsRecordingVoice(true);
    } catch {
      setIsRecordingVoice(false);
    }
  }, [isRecordingVoice, currentTime, updateProject]);

  const handleGenerateSpeak = useCallback(
    (text: string, voice: string, pace: number) => {
      if ('speechSynthesis' in window) {
        const utter = new SpeechSynthesisUtterance(text);
        utter.rate = pace;
        window.speechSynthesis.speak(utter);
      }
      updateProject((p) => ({
        ...p,
        audioClips: [
          ...p.audioClips,
          {
            id: `tts-${Date.now()}`,
            title: `Speak · ${voice}`,
            kind: 'tts',
            start: currentTime,
            duration: Math.max(1.5, text.split(' ').length * 0.45),
            voiceName: voice,
            pace,
            text,
          },
        ],
      }));
    },
    [currentTime, updateProject]
  );

  const handleGenerateSubtitles = useCallback(() => {
    const subs =
      project.audioClips.length > 0
        ? project.audioClips.map((a, i) => ({
            id: `sub-${Date.now()}-${i}`,
            start: a.start,
            end: a.start + a.duration,
            text: a.text || a.title,
          }))
        : [
            { id: 'sub-1', start: 0, end: 3.0, text: 'ScreenPlay Motion Studio — live window animation' },
            { id: 'sub-2', start: 3.2, end: 6.5, text: 'Auto-zoom, smooth cursor paths & Manus AI pacing' },
          ];
    updateProject((p) => ({ ...p, subtitles: subs }));
  }, [project.audioClips, updateProject]);

  const handleApplyAutoEdit = useCallback(
    (directives: ShotDirective[]) => {
      const kfs = directives
        .filter((d) => d.action !== 'cut')
        .map((d, idx) => ({
          id: `ai-kf-${Date.now()}-${idx}`,
          start: Number(d.start) || 0,
          end: Number(d.end) || 2,
          zoom: d.action === 'reset' ? 1 : Math.min(2.5, Math.max(1, Number(d.zoom) || 1.5)),
          centerX: Number(d.panX) ?? 50,
          centerY: Number(d.panY) ?? 50,
          reason: d.reason,
        }));

      const textBoxes = directives
        .filter((d) => d.text && d.text.content)
        .map((d, idx) => {
          const w = createWindowPreset('textbox', 20 + idx, d.start);
          w.title = 'AI Caption';
          w.endTime = d.end;
          w.x = 50;
          w.y = d.text?.position === 'top_center' ? 18 : 80;
          w.width = 48;
          w.height = 16;
          w.textbox = {
            mode: 'Title screen',
            noteColor: '#111318',
            header: false,
            headerColor: '#111318',
            textColor: d.text?.color || '#FFFFFF',
            highlightColor: '#8b5cf6',
            textSize: 28,
            font: d.text?.font || 'Figtree',
            content: d.text!.content,
          };
          return w;
        });

      const hasShake = directives.some((d) => d.cameraShake?.enabled);
      const hasVignette = directives.some((d) => d.vfx?.includes('subtle_vignette'));

      updateProject((p) => ({
        ...p,
        cameraKeyframes: kfs,
        windows: [...p.windows, ...textBoxes],
        canvas: {
          ...p.canvas,
          shake: hasShake ? { ...p.canvas.shake, shakePx: 2.5, speedHz: 8 } : p.canvas.shake,
          lens: hasVignette ? { ...p.canvas.lens, vignette: 35 } : p.canvas.lens,
        },
      }));

      if (!muted) playSfx('whoosh');
      setActiveOverlayText('Applied Auto Edit AI shot directives!');
      setTimeout(() => setActiveOverlayText(null), 2500);
    },
    [muted, updateProject]
  );

  const handleSnapshot = () => {
    const c = document.createElement('canvas');
    c.width = project.canvas.width;
    c.height = project.canvas.height;
    const ctx = c.getContext('2d');
    if (ctx) {
      ctx.fillStyle = project.canvas.wallpaper.color;
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 48px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`${project.name} · ${currentTime.toFixed(2)}s`, c.width / 2, c.height / 2);
      const a = document.createElement('a');
      a.href = c.toDataURL('image/png');
      a.download = `${project.name.replace(/\s+/g, '-')}-snapshot.png`;
      a.click();
    }
  };

  const handleRenderVideo = async (opts: { format: string; matte: string }) => {
    setRendering(true);
    setRenderProgress(0);
    const c = document.createElement('canvas');
    c.width = Math.min(1280, project.canvas.width);
    c.height = Math.round((c.width * project.canvas.height) / project.canvas.width);
    const ctx = c.getContext('2d');
    if (!ctx) {
      setRendering(false);
      return;
    }

    const stream = c.captureStream(30);
    const rec = new MediaRecorder(stream, { mimeType: 'video/webm' });
    const chunks: Blob[] = [];
    rec.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };
    rec.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = `${project.name.replace(/\s+/g, '-')}.${opts.format === 'MP4' ? 'mp4' : 'webm'}`;
      a.click();
      setRendering(false);
      setShowRenderModal(false);
    };
    rec.start();

    const totalSteps = 25;
    for (let i = 0; i <= totalSteps; i++) {
      ctx.fillStyle =
        opts.matte === 'black' ? '#000000' : opts.matte === 'white' ? '#ffffff' : project.canvas.wallpaper.color;
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.fillStyle = opts.matte === 'white' ? '#000000' : 'rgba(25,27,34,0.92)';
      ctx.fillRect(c.width * 0.18, c.height * 0.2, c.width * 0.64, c.height * 0.6);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText(project.name, c.width * 0.22, c.height * 0.28);
      setRenderProgress((i / totalSteps) * 100);
      await new Promise((r) => setTimeout(r, 40));
    }
    rec.stop();
  };

  const activeCamKf = project.cameraKeyframes.find(
    (k) => currentTime >= k.start && currentTime <= k.end
  );
  const effectiveZoom = cameraViewOn ? activeCamKf?.zoom ?? project.canvas.zoom : 1;
  const effectiveX = cameraViewOn ? activeCamKf?.centerX ?? project.canvas.centerX : 50;
  const effectiveY = cameraViewOn ? activeCamKf?.centerY ?? project.canvas.centerY : 50;

  const activeCursor = project.cursorActions.find(
    (c) => currentTime >= c.start && currentTime <= c.start + c.length
  );
  let cursorPosX = 50;
  let cursorPosY = 50;
  if (activeCursor) {
    const progress = (currentTime - activeCursor.start) / Math.max(0.01, activeCursor.length);
    const angle = progress * Math.PI * 2;
    cursorPosX = activeCursor.centerX + Math.cos(angle) * (activeCursor.width / 2);
    cursorPosY = activeCursor.centerY + Math.sin(angle) * (activeCursor.height / 2);
  }

  const activeSub = project.subtitles.find(
    (s) => currentTime >= s.start && currentTime <= s.end
  );

  const visibleWindows = project.windows
    .filter((w) => currentTime >= w.startTime && currentTime <= w.endTime)
    .filter((w) => (!isolateSelected || !selectedWindowId ? true : w.id === selectedWindowId));

  const windowShadowCss =
    project.canvas.shadows.mode === 'None'
      ? 'none'
      : `0 ${project.canvas.shadows.offset}px ${project.canvas.shadows.blur}px rgba(0,0,0,${
          project.canvas.shadows.opacity / 100
        })`;

  const hasFullscreenMedia = visibleWindows.some((w) => w.type === 'media');
  const activeMediaWin = visibleWindows.find((w) => w.type === 'media');
  const mainVideoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const v = mainVideoRef.current;
    if (!v) return;
    v.muted = muted;
    if (isPlaying && v.paused) {
      v.play().catch(() => {});
    } else if (!isPlaying && !v.paused) {
      v.pause();
    }
  }, [isPlaying, muted, activeMediaWin?.id]);

  useEffect(() => {
    const v = mainVideoRef.current;
    if (!v || isPlaying) return;
    if (Math.abs(v.currentTime - currentTime) > 0.15) {
      v.currentTime = currentTime;
    }
  }, [currentTime, isPlaying]);

  const selectedWindow = project.windows.find((w) => w.id === selectedWindowId) || null;
  const selectedCursor = project.cursorActions.find((c) => c.id === selectedCursorId) || null;

  const handleSelectWindow = useCallback((id: string) => {
    setSelectedWindowId(id);
    setSelectedCursorId(null);
    setInspectorMode('window');
  }, []);

  const handleCommitWindowMove = useCallback(
    (id: string, x: number, y: number) => {
      updateProject((p) => ({
        ...p,
        windows: p.windows.map((w) => (w.id === id ? { ...w, x, y } : w)),
      }));
    },
    [updateProject]
  );

  return (
    <div
      className="h-screen w-screen flex flex-col overflow-hidden select-none"
      style={{ backgroundColor: theme.bg, color: theme.text }}
    >
      {/* Top Bar */}
      <header className="h-12 px-3 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setInspectorMode('canvas')}
            className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-white/5 cursor-pointer"
          >
            <div className="w-6 h-6 rounded-md border border-white/25 bg-[#18181d] flex items-center justify-center">
              <Monitor className="w-3.5 h-3.5 text-white" />
            </div>
            <span className="font-semibold text-[13px] tracking-tight">ScreenPlay</span>
          </button>

          <button
            onClick={() => {
              setTourStep(0);
              setShowTour(true);
            }}
            className="w-6 h-6 rounded-full border border-white/10 flex items-center justify-center text-zinc-400 hover:text-white cursor-pointer"
            title="Take the tour"
          >
            <HelpCircle className="w-3.5 h-3.5" />
          </button>

          <input
            type="text"
            value={project.name}
            onChange={(e) => updateProject((p) => ({ ...p, name: e.target.value }), false)}
            className="w-28 px-2 py-1 rounded-lg text-xs font-medium bg-transparent hover:bg-white/5 focus:bg-white/10 focus:outline-none"
          />

          <div className="flex items-center gap-0.5 border-l border-white/10 pl-2">
            <button
              onClick={handleUndo}
              disabled={history.length === 0}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white disabled:opacity-30 cursor-pointer"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleRedo}
              disabled={redoStack.length === 0}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-white disabled:opacity-30 cursor-pointer"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            onClick={() => setShowProjectsModal(true)}
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 hover:bg-white/5 cursor-pointer"
          >
            <FolderOpen className="w-3.5 h-3.5 text-zinc-400" />
            Projects
          </button>

          <button
            onClick={() => setShowSettingsModal(true)}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/5 cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5" />
          </button>

          <div className="px-2.5 py-1 rounded-full text-[11px] flex items-center gap-1.5 bg-[#15161b] border border-white/[0.07]">
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                savedState === 'Saved' ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
            />
            <span className="text-zinc-300">{savedState}</span>
          </div>
          <span className="text-[11px] text-zinc-500 font-mono">v2.49</span>
        </div>

        <div className="flex items-center gap-2 relative">
          <div className="relative">
            <button
              onClick={() => setShowSizeMenu((s) => !s)}
              className="px-3 py-1.5 rounded-lg bg-[#15161b] border border-white/[0.08] text-xs flex items-center gap-2 cursor-pointer"
            >
              <span>{project.canvas.presetLabel}</span>
              <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
            </button>
            {showSizeMenu && (
              <div className="absolute right-0 top-10 z-50 w-52 sp-card shadow-2xl p-1.5 flex flex-col gap-0.5 text-xs">
                {DESKTOP_SIZE_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    onClick={() => {
                      updateProject((p) => ({
                        ...p,
                        canvas: {
                          ...p.canvas,
                          presetLabel: preset.label,
                          width: preset.width,
                          height: preset.height,
                        },
                      }));
                      setShowSizeMenu(false);
                    }}
                    className="px-2.5 py-1.5 rounded-lg text-left hover:bg-white/10 flex items-center justify-between cursor-pointer"
                  >
                    <span>{preset.label}</span>
                    {project.canvas.presetLabel === preset.label && <Check className="w-3 h-3" />}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="relative">
            <button
              onClick={() => setShowThemeMenu((s) => !s)}
              className="p-2 rounded-lg bg-[#15161b] border border-white/[0.08] text-zinc-300 hover:text-white cursor-pointer"
              title="Editor theme"
            >
              <Palette className="w-3.5 h-3.5" />
            </button>
            {showThemeMenu && (
              <div className="absolute right-0 top-10 z-50 w-56 sp-card shadow-2xl p-3 flex flex-col gap-2.5 text-xs">
                <div className="font-semibold text-zinc-300">Editor theme</div>
                <div className="grid grid-cols-2 gap-1">
                  {(Object.keys(EDITOR_THEMES) as EditorThemeId[]).map((th) => (
                    <button
                      key={th}
                      onClick={() => setEditorTheme(th)}
                      className={`py-1 px-2 rounded-md text-left cursor-pointer ${
                        editorTheme === th ? 'bg-white text-black font-semibold' : 'sp-inset text-zinc-300'
                      }`}
                    >
                      {th}
                    </button>
                  ))}
                </div>
                <div className="font-semibold text-zinc-300 pt-1">Motion</div>
                <div className="grid grid-cols-3 gap-1">
                  {(['Full', 'Calm', 'Off'] as MotionMode[]).map((m) => (
                    <button
                      key={m}
                      onClick={() => setMotionMode(m)}
                      className={`py-1 rounded-md cursor-pointer ${
                        motionMode === m ? 'bg-white text-black font-semibold' : 'sp-inset text-zinc-300'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button
            onClick={handleSnapshot}
            className="p-2 rounded-lg bg-[#15161b] border border-white/[0.08] text-zinc-300 hover:text-white cursor-pointer"
            title="Snapshot the current frame"
          >
            <Camera className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() => setShowRenderModal(true)}
            className="px-3.5 py-1.5 rounded-lg bg-white text-black text-xs font-semibold flex items-center gap-1.5 hover:bg-zinc-200 cursor-pointer"
          >
            <Clapperboard className="w-3.5 h-3.5" />
            Render
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex min-h-0 px-2 gap-2">
        {/* Left + Center Column */}
        <div className="flex-1 flex flex-col min-w-0 min-h-0">
          <div className="flex-1 flex gap-2 min-h-0 pb-2">
            {/* Left Sidebar: Separate Media pool + Power Bin cards matching ScreenPlay */}
            <aside className="w-60 shrink-0 flex flex-col gap-2 min-h-0 overflow-y-auto">
              {/* Media Pool Card */}
              <div className="sp-panel flex flex-col overflow-hidden shrink-0">
                <div className="p-2.5 flex items-center justify-between">
                  <button
                    onClick={() => setPoolOpen((o) => !o)}
                    className="flex items-center gap-1.5 text-xs font-medium cursor-pointer"
                  >
                    {poolOpen ? <ChevronDown className="w-3.5 h-3.5 text-zinc-400" /> : <ChevronRight className="w-3.5 h-3.5 text-zinc-400" />}
                    <span>Media pool</span>
                    <span className="text-zinc-500 text-[11px]">{project.mediaPool.length}</span>
                  </button>
                  <div className="flex items-center gap-1 text-zinc-400">
                    <label className="p-1 rounded hover:text-white cursor-pointer" title="Import files">
                      <FolderPlus className="w-3.5 h-3.5" />
                      <input
                        type="file"
                        multiple
                        accept="video/*,image/*,audio/*"
                        className="hidden"
                        onChange={(e) => handleImportMediaFiles(e.target.files, 'Imported')}
                      />
                    </label>
                    <button className="p-1 rounded hover:text-white cursor-pointer" title="Paste">
                      <ClipboardPaste className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={handleRecordScreen}
                      className={`p-1 rounded hover:text-white cursor-pointer ${
                        isRecordingScreen ? 'text-rose-400 animate-pulse' : ''
                      }`}
                      title="Record screen"
                    >
                      <Disc className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {poolOpen && (
                  <div className="px-2.5 pb-2.5 flex flex-col gap-2">
                    {project.mediaPool.length === 0 ? (
                      <label className="py-5 px-3 rounded-xl border border-white/[0.06] bg-[#16171c] hover:border-white/15 flex flex-col items-center justify-center gap-2 text-center cursor-pointer">
                        <Upload className="w-4 h-4 text-zinc-400" />
                        <span className="text-[11px] text-zinc-400 leading-snug">
                          Drop videos, images, audio or a .sor recording here
                        </span>
                        <input
                          type="file"
                          multiple
                          accept="video/*,image/*,audio/*"
                          className="hidden"
                          onChange={(e) => handleImportMediaFiles(e.target.files, 'Imported')}
                        />
                      </label>
                    ) : (
                      <div className="flex flex-col gap-2">
                        {project.mediaPool.map((item) => (
                          <div
                            key={item.id}
                            onClick={() => {
                              if (item.windowType) addWindow(item.windowType);
                            }}
                            className="p-2 rounded-lg bg-[#17181e] border border-white/[0.07] hover:border-white/25 cursor-pointer flex items-center justify-between gap-2"
                          >
                            <span className="text-[11px] text-zinc-200 truncate">{item.name}</span>
                            <span className="text-[10px] text-zinc-500">0:0{item.duration}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Power Bin Card */}
              <div className="sp-panel flex flex-col overflow-hidden shrink-0">
                <div className="p-2.5 flex items-center justify-between">
                  <button
                    onClick={() => setPowerBinOpen((o) => !o)}
                    className="flex items-center gap-1.5 text-xs font-medium cursor-pointer"
                  >
                    {powerBinOpen ? <ChevronDown className="w-3.5 h-3.5 text-zinc-400" /> : <ChevronRight className="w-3.5 h-3.5 text-zinc-400" />}
                    <FolderOpen className="w-3.5 h-3.5 text-zinc-400" />
                    <span>Power Bin</span>
                  </button>
                </div>
                {powerBinOpen && (
                  <div className="px-2.5 pb-2.5 flex flex-col gap-2">
                    <label className="py-5 px-3 rounded-xl border border-white/[0.06] bg-[#16171c] hover:border-white/15 flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer">
                      <Upload className="w-4 h-4 text-zinc-400" />
                      <span className="text-[11px] text-zinc-400">Drop files to import</span>
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleImportMediaFiles(e.target.files, 'Power Bin')}
                      />
                    </label>
                    <p className="text-[11px] text-zinc-500 px-0.5 leading-snug">
                      Empty. Add icons or cursor images to reuse them in any project.
                    </p>
                  </div>
                )}
              </div>
            </aside>

            {/* Center Canvas Stage */}
            <main
              ref={stageRef}
              onClick={() => {
                setSelectedWindowId(null);
                setSelectedCursorId(null);
                setInspectorMode('canvas');
              }}
              className="flex-1 sp-panel stage-dots relative overflow-hidden flex items-center justify-center"
            >
              {/* Top-left Green Square Creation Buttons matching ScreenPlay */}
              <div
                className="absolute top-2.5 left-2.5 z-30 flex flex-col gap-1.5"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="relative">
                  <button
                    onClick={() => {
                      setShowAddWindowMenu((v) => !v);
                      setShowAddCursorMenu(false);
                    }}
                    className="w-8 h-8 rounded-lg bg-[#38d98b] hover:bg-[#4ae89c] text-black flex items-center justify-center shadow-lg cursor-pointer"
                    title="Add window at playhead"
                  >
                    <AppWindow className="w-4 h-4" />
                  </button>
                  {showAddWindowMenu && (
                    <div className="absolute left-0 top-10 w-48 sp-card shadow-2xl p-1.5 flex flex-col gap-0.5 text-xs">
                      <div className="px-2 py-1 text-[10px] font-semibold text-zinc-400 uppercase">
                        Desktop assets
                      </div>
                      {(
                        [
                          ['media', 'Media window', Video],
                          ['messaging', 'Messaging', MessageSquare],
                          ['code', 'Code snippet', Code2],
                          ['figma', 'Figma', Layers],
                          ['lottie', 'Lottie', Sparkles],
                          ['notifications', 'Notifications', Bell],
                          ['textbox', 'Text box', FileText],
                        ] as const
                      ).map(([type, label, Icon]) => (
                        <button
                          key={type}
                          onClick={() => addWindow(type)}
                          className="px-2.5 py-1.5 rounded-lg text-left text-zinc-200 hover:bg-white/10 flex items-center gap-2 cursor-pointer"
                        >
                          <Icon className="w-3.5 h-3.5 text-[#38d98b]" />
                          {label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="relative">
                  <button
                    onClick={() => {
                      setShowAddCursorMenu((v) => !v);
                      setShowAddWindowMenu(false);
                    }}
                    className="w-8 h-8 rounded-lg bg-[#38d98b] hover:bg-[#4ae89c] text-black flex items-center justify-center shadow-lg cursor-pointer"
                    title="Add cursor action at playhead"
                  >
                    <MousePointer2 className="w-4 h-4" />
                  </button>
                  {showAddCursorMenu && (
                    <div className="absolute left-0 top-10 w-44 sp-card shadow-2xl p-1.5 flex flex-col gap-0.5 text-xs">
                      <div className="px-2 py-1 text-[10px] font-semibold text-zinc-400 uppercase">
                        Add cursor action
                      </div>
                      {(['Park', 'Drag', 'Path', 'Arrow', 'Hide'] as CursorActionType[]).map((ct) => (
                        <button
                          key={ct}
                          onClick={() => addCursorAction(ct)}
                          className="px-2.5 py-1.5 rounded-lg text-left text-zinc-200 hover:bg-white/10 cursor-pointer"
                        >
                          {ct === 'Hide' ? 'Hide cursor' : ct}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Top-right Viewport Tools matching ScreenPlay */}
              <div
                className="absolute top-2.5 right-2.5 z-30 flex flex-col gap-1.5"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="rounded-xl bg-[#18181d] border border-white/[0.08] p-1 flex flex-col gap-1 shadow-xl">
                  <button
                    onClick={() => setStageTool('select')}
                    className={`p-1.5 rounded-lg cursor-pointer ${
                      stageTool === 'select' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <MousePointer2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setStageTool('pan')}
                    className={`p-1.5 rounded-lg cursor-pointer ${
                      stageTool === 'pan' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <Hand className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setStageTool('zoom')}
                    className={`p-1.5 rounded-lg cursor-pointer ${
                      stageTool === 'zoom' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="rounded-xl bg-[#18181d] border border-white/[0.08] p-1 flex flex-col gap-1 shadow-xl">
                  <button
                    onClick={() => setCameraViewOn((v) => !v)}
                    className={`p-1.5 rounded-lg cursor-pointer ${
                      cameraViewOn ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <Camera className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setCompEffectsOn((v) => !v)}
                    className={`p-1.5 rounded-lg cursor-pointer ${
                      compEffectsOn ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setCameraBoundsShown((v) => !v)}
                    className={`p-1.5 rounded-lg cursor-pointer ${
                      cameraBoundsShown ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    <SquareDashed className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Virtual Desktop / CapCut Fullscreen Canvas */}
              <div
                className="relative overflow-hidden shadow-2xl"
                style={
                  hasFullscreenMedia
                    ? {
                        width: '100%',
                        height: '100%',
                        backgroundColor: '#000000',
                        transform: `scale3d(${(stageScalePct / 100) * effectiveZoom}, ${
                          (stageScalePct / 100) * effectiveZoom
                        }, 1)`,
                        transformOrigin: `${effectiveX}% ${effectiveY}%`,
                        willChange: 'transform',
                      }
                    : {
                        aspectRatio: `${project.canvas.width} / ${project.canvas.height}`,
                        height: project.canvas.height >= project.canvas.width ? '88%' : 'auto',
                        width: project.canvas.width > project.canvas.height ? '90%' : 'auto',
                        maxHeight: '90%',
                        maxWidth: '94%',
                        backgroundColor: project.canvas.wallpaper.color,
                        backgroundImage: project.canvas.wallpaper.imageUrl
                          ? `url(${project.canvas.wallpaper.imageUrl})`
                          : 'radial-gradient(circle at 50% 35%, rgba(255,255,255,0.04), transparent 70%)',
                        backgroundSize: 'cover',
                        transform: `scale3d(${(stageScalePct / 100) * effectiveZoom}, ${
                          (stageScalePct / 100) * effectiveZoom
                        }, 1)`,
                        transformOrigin: `${effectiveX}% ${effectiveY}%`,
                        outline: cameraBoundsShown ? '1px solid rgba(255,255,255,0.08)' : 'none',
                        willChange: 'transform',
                      }
                }
              >
                {activeMediaWin?.media?.url && (
                  activeMediaWin.media.kind === 'video' ? (
                    <video
                      ref={mainVideoRef}
                      src={activeMediaWin.media.url}
                      playsInline
                      loop={loop}
                      muted={muted}
                      onLoadedMetadata={(e) => {
                        const d = e.currentTarget.duration;
                        if (d && Number.isFinite(d)) {
                          updateProject((p) => ({
                            ...p,
                            duration: Number(d.toFixed(2)),
                            windows: p.windows.map((w) =>
                              w.id === activeMediaWin.id ? { ...w, endTime: Number(d.toFixed(2)) } : w
                            ),
                          }), false);
                        }
                      }}
                      className="absolute inset-0 w-full h-full object-contain bg-black"
                    />
                  ) : (
                    <img
                      src={activeMediaWin.media.url}
                      alt={activeMediaWin.media.name}
                      className="absolute inset-0 w-full h-full object-contain bg-black"
                    />
                  )
                )}

                {!hasFullscreenMedia && project.canvas.wallpaper.videoUrl && (
                  <video
                    src={project.canvas.wallpaper.videoUrl}
                    autoPlay
                    loop
                    muted
                    className="absolute inset-0 w-full h-full object-cover pointer-events-none"
                  />
                )}

                {project.settings.recordPlayer && (
                  <div className="absolute top-3 right-3 z-40 px-2.5 py-1 rounded-full bg-black/50 border border-white/15 flex items-center gap-2 text-[10px] text-white">
                    <Disc className={`w-3.5 h-3.5 text-violet-400 ${isPlaying ? 'animate-spin' : ''}`} />
                    <span>Now Playing</span>
                  </div>
                )}

                {/* Active Stage Windows (non-media overlays only when full-bleed media active) */}
                {visibleWindows
                  .filter((w) => w.type !== 'media')
                  .map((win) => (
                    <StageWindowView
                      key={win.id}
                      win={win}
                      selected={win.id === selectedWindowId}
                      settings={project.settings}
                      shadowCss={windowShadowCss}
                      onSelect={handleSelectWindow}
                      onCommitMove={handleCommitWindowMove}
                    />
                  ))}

                {/* Purple Cursor Path Overlay matching ScreenPlay */}
                {selectedCursor && (
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      setInspectorMode('cursor');
                    }}
                    style={{
                      left: `${selectedCursor.centerX}%`,
                      top: `${selectedCursor.centerY}%`,
                      width: `${selectedCursor.width}%`,
                      height: `${selectedCursor.height}%`,
                      transform: `translate3d(-50%, -50%, 0) rotate(${selectedCursor.rotation}deg)`,
                    }}
                    className="absolute z-50 rounded-full border-[1.5px] border-dashed border-violet-400 bg-violet-500/20 pointer-events-auto flex items-center justify-center"
                  >
                    <div className="absolute -top-5 left-1/2 -translate-x-1/2 flex flex-col items-center">
                      <span className="w-5 h-5 rounded-full bg-violet-400 text-black flex items-center justify-center shadow">
                        <RotateCw className="w-3 h-3" />
                      </span>
                      <span className="w-[1.5px] h-2 bg-violet-400" />
                    </div>
                    <span className="w-2.5 h-2.5 rounded-full bg-violet-400 ring-2 ring-white/80" />
                  </div>
                )}

                {/* Animated Virtual Cursor */}
                {project.settings.showMouseCursor && (
                  <div
                    className="absolute z-50 pointer-events-none"
                    style={{
                      left: `${cursorPosX}%`,
                      top: `${cursorPosY}%`,
                      transform: `translate3d(-20%, -15%, 0) scale(${project.settings.cursorSize})`,
                      willChange: 'left, top',
                    }}
                  >
                    <MousePointer2 className="w-4 h-4 text-white fill-black drop-shadow" />
                  </div>
                )}

                {/* Subtle Monochrome Frosted Taskbar matching ScreenPlay */}
                {project.canvas.taskbar.show && (
                  <div
                    className="absolute left-1/2 -translate-x-1/2 z-40 flex items-center px-2 py-1 border border-white/15"
                    style={{
                      bottom: `${10 + project.canvas.taskbar.lift}px`,
                      borderRadius: `${project.canvas.taskbar.cornerRadius}px`,
                      backgroundColor: 'rgba(255,255,255,0.08)',
                      gap: '5px',
                      transform: `translateX(-50%) scale(${project.canvas.taskbar.scale})`,
                    }}
                  >
                    {[0, 1, 2, 3].map((idx) => (
                      <div key={idx} className="w-4 h-4 rounded-md bg-white/20" />
                    ))}
                  </div>
                )}

                {activeSub && (
                  <div className="absolute bottom-12 left-1/2 -translate-x-1/2 z-50 px-3 py-1 rounded-lg bg-black/75 text-white text-xs font-medium text-center max-w-[80%]">
                    {activeSub.text}
                  </div>
                )}

                {compEffectsOn && project.canvas.lens.vignette > 0 && (
                  <div
                    className="absolute inset-0 pointer-events-none z-40"
                    style={{
                      boxShadow: `inset 0 0 ${project.canvas.lens.vignette * 2}px rgba(0,0,0,0.85)`,
                    }}
                  />
                )}
              </div>

              {activeOverlayText && (
                <div className="absolute top-3 left-1/2 -translate-x-1/2 z-50 px-3 py-1.5 rounded-full bg-[#38d98b] text-black text-xs font-semibold shadow-lg">
                  {activeOverlayText}
                </div>
              )}

              {/* Bottom-left Transport Pill */}
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute bottom-2.5 left-2.5 z-30 rounded-xl bg-[#18181d] border border-white/[0.08] p-1 flex items-center gap-1 shadow-xl"
              >
                <button
                  onClick={() => setIsPlaying((p) => !p)}
                  className="p-1.5 rounded-lg text-white hover:bg-white/10 cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                </button>
                <button
                  onClick={() => setLoop((l) => !l)}
                  className={`p-1.5 rounded-lg cursor-pointer ${
                    loop ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <Repeat className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setMuted((m) => !m)}
                  className="p-1.5 rounded-lg text-zinc-300 hover:text-white cursor-pointer"
                >
                  {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                </button>
              </div>

              {/* Bottom-right Zoom & Quality Pill */}
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute bottom-2.5 right-2.5 z-30 rounded-xl bg-[#18181d] border border-white/[0.08] p-1 flex items-center gap-1 shadow-xl text-[11px]"
              >
                <button
                  onClick={() => setStageScalePct((s) => Math.max(40, s - 15))}
                  className="p-1 rounded-lg text-zinc-400 hover:text-white cursor-pointer"
                >
                  <Minus className="w-3 h-3" />
                </button>
                <span className="px-1 font-mono text-zinc-200">{stageScalePct}%</span>
                <button
                  onClick={() => setStageScalePct((s) => Math.min(200, s + 15))}
                  className="p-1 rounded-lg text-zinc-400 hover:text-white cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                </button>
                <button
                  onClick={() => setStageScalePct(100)}
                  className="p-1 rounded-lg text-zinc-400 hover:text-white cursor-pointer"
                >
                  <Focus className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setIsolateSelected((v) => !v)}
                  className={`p-1 rounded-lg cursor-pointer ${
                    isolateSelected ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => stageRef.current?.requestFullscreen?.()}
                  className="p-1 rounded-lg text-zinc-400 hover:text-white cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() =>
                    setPreviewQuality((q) => (q === 'Full' ? '1/2' : q === '1/2' ? '1/4' : 'Full'))
                  }
                  className="px-2 py-0.5 rounded-md bg-[#111115] text-zinc-200 font-mono cursor-pointer"
                >
                  {previewQuality}
                </button>
                <button
                  onClick={() => setEveryFrame((v) => !v)}
                  className={`px-2 py-0.5 rounded-md font-medium cursor-pointer ${
                    everyFrame ? 'bg-white text-black' : 'text-zinc-400'
                  }`}
                >
                  Every frame
                </button>
              </div>
            </main>
          </div>

          <TimelinePanel
            currentTime={currentTime}
            duration={project.duration}
            onSeek={(t) => setCurrentTime(t)}
            windows={project.windows}
            selectedWindowId={selectedWindowId}
            onSelectWindow={handleSelectWindow}
            cursorActions={project.cursorActions}
            selectedCursorId={selectedCursorId}
            onSelectCursor={(id) => {
              setSelectedCursorId(id);
              setSelectedWindowId(null);
              setInspectorMode('cursor');
            }}
            cameraKeyframes={project.cameraKeyframes}
            audioClips={project.audioClips}
            onBladeAtPlayhead={() => {
              if (!selectedWindowId) return;
              updateProject((p) => ({
                ...p,
                windows: p.windows.map((w) =>
                  w.id === selectedWindowId ? { ...w, endTime: Math.max(w.startTime + 0.3, currentTime) } : w
                ),
              }));
            }}
            onRecordVoiceover={handleRecordVoiceover}
            isRecordingVoice={isRecordingVoice}
            onGenerateSpeak={handleGenerateSpeak}
            onGenerateSubtitles={handleGenerateSubtitles}
            onOpenAutoAi={() => setInspectorMode('ai')}
          />
        </div>

        {/* Right Inspector */}
        <RightInspector
          mode={inspectorMode}
          setMode={setInspectorMode}
          canvas={project.canvas}
          onUpdateCanvas={(patch) =>
            updateProject((p) => ({ ...p, canvas: { ...p.canvas, ...patch } }))
          }
          selectedWindow={selectedWindow}
          onUpdateWindow={(id, patch) =>
            updateProject((p) => ({
              ...p,
              windows: p.windows.map((w) => (w.id === id ? { ...w, ...patch } : w)),
            }))
          }
          onDeleteWindow={(id) => {
            updateProject((p) => ({
              ...p,
              windows: p.windows.filter((w) => w.id !== id),
            }));
            setSelectedWindowId(null);
            setInspectorMode('canvas');
          }}
          selectedCursor={selectedCursor}
          onUpdateCursor={(id, patch) =>
            updateProject((p) => ({
              ...p,
              cursorActions: p.cursorActions.map((c) => (c.id === id ? { ...c, ...patch } : c)),
            }))
          }
          onDeleteCursor={(id) => {
            updateProject((p) => ({
              ...p,
              cursorActions: p.cursorActions.filter((c) => c.id !== id),
            }));
            setSelectedCursorId(null);
            setInspectorMode('canvas');
          }}
          duration={project.duration}
          onApplyAutoEdit={handleApplyAutoEdit}
        />
      </div>

      {showTour && (
        <TourModal step={tourStep} setStep={setTourStep} onClose={() => setShowTour(false)} />
      )}

      {showProjectsModal && (
        <ProjectsModal
          projects={projects}
          activeId={project.id}
          onSelect={(p) => setActiveId(p.id)}
          onCreateNew={() => {
            const np = createInitialProject();
            np.id = `proj-${Date.now()}`;
            np.name = `Project ${projects.length + 1}`;
            setProjects((prev) => [np, ...prev]);
            setActiveId(np.id);
          }}
          onCreateRetro={() => {
            const rp = createRetroTemplateProject();
            setProjects((prev) => [rp, ...prev]);
            setActiveId(rp.id);
          }}
          onImportJson={(imp) => {
            imp.id = `proj-${Date.now()}`;
            setProjects((prev) => [imp, ...prev]);
            setActiveId(imp.id);
          }}
          onClose={() => setShowProjectsModal(false)}
        />
      )}

      {showSettingsModal && (
        <ProjectSettingsModal
          project={project}
          onUpdateSettings={(patch) =>
            updateProject((p) => ({ ...p, settings: { ...p.settings, ...patch } }))
          }
          onUpdateCanvas={(patch) =>
            updateProject((p) => ({ ...p, canvas: { ...p.canvas, ...patch } }))
          }
          onClose={() => setShowSettingsModal(false)}
        />
      )}

      {showRenderModal && (
        <RenderModal
          project={project}
          onRender={handleRenderVideo}
          rendering={rendering}
          progress={renderProgress}
          onClose={() => setShowRenderModal(false)}
        />
      )}
    </div>
  );
}

export default App;
