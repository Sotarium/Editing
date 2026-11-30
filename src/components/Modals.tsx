import React, { useState } from 'react';
import { X, Check, Download, FolderOpen, Plus, Sparkles } from 'lucide-react';
import { TOUR_STEPS } from '../presets';
import { OSThemeId, ProjectSettings, ScreenPlayProject } from '../types';

export const TourModal: React.FC<{
  step: number;
  setStep: (s: number) => void;
  onClose: () => void;
}> = ({ step, setStep, onClose }) => {
  const current = TOUR_STEPS[step] || TOUR_STEPS[0];
  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-[#191b20] border border-[#2d303a] shadow-2xl p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-medium text-zinc-400">
            Step {step + 1} of {TOUR_STEPS.length} · {current.title}
          </span>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 cursor-pointer"
            title="End the tour"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs leading-relaxed text-zinc-200">{current.body}</p>

        <div className="flex gap-1">
          {TOUR_STEPS.map((_, i) => (
            <button
              key={i}
              onClick={() => setStep(i)}
              className={`h-1 flex-1 rounded-full cursor-pointer transition ${
                i <= step ? 'bg-white' : 'bg-[#2a2d36]'
              }`}
            />
          ))}
        </div>

        <div className="flex items-center justify-between pt-1">
          <button
            disabled={step === 0}
            onClick={() => setStep(Math.max(0, step - 1))}
            className="px-3 py-1.5 rounded-lg bg-[#252730] text-xs text-zinc-200 disabled:opacity-40 cursor-pointer"
          >
            Back
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="px-3 py-1.5 rounded-lg text-xs text-zinc-400 hover:text-white cursor-pointer"
            >
              Skip tour
            </button>
            <button
              onClick={() => (step < TOUR_STEPS.length - 1 ? setStep(step + 1) : onClose())}
              className="px-4 py-1.5 rounded-lg bg-white text-black text-xs font-semibold hover:bg-zinc-200 cursor-pointer"
            >
              {step < TOUR_STEPS.length - 1 ? 'Next' : 'Finish'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ProjectsModal: React.FC<{
  projects: ScreenPlayProject[];
  activeId: string;
  onSelect: (p: ScreenPlayProject) => void;
  onCreateNew: () => void;
  onCreateRetro: () => void;
  onImportJson: (p: ScreenPlayProject) => void;
  onClose: () => void;
}> = ({ projects, activeId, onSelect, onCreateNew, onCreateRetro, onImportJson, onClose }) => (
  <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
    <div className="w-full max-w-2xl rounded-2xl bg-[#191b20] border border-[#2d303a] shadow-2xl p-5 flex flex-col gap-4 max-h-[82vh]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FolderOpen className="w-4 h-4 text-zinc-300" />
          <h2 className="text-sm font-semibold text-white">Projects · {projects.length} in this browser</h2>
        </div>
        <button onClick={onClose} className="text-zinc-400 hover:text-white cursor-pointer">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => {
            onCreateNew();
            onClose();
          }}
          className="px-3 py-1.5 rounded-lg bg-white text-black text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" /> New
        </button>
        <button
          onClick={() => {
            onCreateRetro();
            onClose();
          }}
          className="px-3 py-1.5 rounded-lg bg-[#272932] hover:bg-[#323540] text-xs text-zinc-100 flex items-center gap-1.5 cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-300" /> From template: Retro
        </button>
        <label className="px-3 py-1.5 rounded-lg bg-[#272932] hover:bg-[#323540] text-xs text-zinc-100 cursor-pointer">
          Import .json
          <input
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              try {
                const parsed = JSON.parse(await f.text()) as ScreenPlayProject;
                if (parsed && parsed.canvas) {
                  onImportJson(parsed);
                  onClose();
                }
              } catch {
                // ignore invalid file
              }
            }}
          />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 overflow-y-auto">
        {projects.map((p) => (
          <div
            key={p.id}
            onClick={() => {
              onSelect(p);
              onClose();
            }}
            className={`p-3 rounded-xl border cursor-pointer transition ${
              p.id === activeId
                ? 'bg-[#252832] border-white/40'
                : 'bg-[#121317] border-[#272932] hover:border-zinc-600'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-white truncate">{p.name}</span>
              {p.id === activeId && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                  Open now
                </span>
              )}
            </div>
            <div className="text-[10px] text-zinc-400 mt-1">
              {p.canvas.width}×{p.canvas.height} · {p.windows.length} windows ·{' '}
              {new Date(p.updatedAt).toLocaleTimeString()}
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export const ProjectSettingsModal: React.FC<{
  project: ScreenPlayProject;
  onUpdateSettings: (patch: Partial<ProjectSettings>) => void;
  onUpdateCanvas: (patch: Partial<ScreenPlayProject['canvas']>) => void;
  onClose: () => void;
}> = ({ project, onUpdateSettings, onUpdateCanvas, onClose }) => {
  const [section, setSection] = useState(1);
  const sections = [
    '01 Canvas',
    '02 Theme',
    '03 My themes',
    '04 Mirror desktop',
    '05 Window style',
    '06 Desktop icons',
    '07 Record player',
    '08 Cursor',
    '09 Sound effects',
    '10 Agents',
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-3xl h-[540px] rounded-2xl bg-[#191b20] border border-[#2d303a] shadow-2xl flex overflow-hidden">
        <div className="w-48 border-r border-[#272932] bg-[#121317] p-3 flex flex-col gap-1">
          <div className="text-xs font-semibold text-white px-2 pb-2">Project settings</div>
          {sections.map((label, idx) => (
            <button
              key={label}
              onClick={() => setSection(idx + 1)}
              className={`text-left px-2.5 py-1.5 rounded-lg text-[11px] cursor-pointer ${
                section === idx + 1 ? 'bg-[#272932] text-white font-medium' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex-1 p-5 flex flex-col justify-between overflow-y-auto">
          <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-white">{sections[section - 1]}</h3>
              <button onClick={onClose} className="text-zinc-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            {section === 1 && (
              <div className="flex flex-col gap-3 text-xs">
                <div className="grid grid-cols-3 gap-2">
                  {([24, 30, 60] as const).map((fps) => (
                    <button
                      key={fps}
                      onClick={() => onUpdateCanvas({ fps })}
                      className={`py-2 rounded-lg border cursor-pointer ${
                        project.canvas.fps === fps
                          ? 'bg-white text-black border-white font-semibold'
                          : 'bg-[#121317] border-[#272932] text-zinc-300'
                      }`}
                    >
                      {fps} fps
                    </button>
                  ))}
                </div>
                <label className="flex items-center justify-between bg-[#121317] p-2.5 rounded-lg border border-[#272932]">
                  <span className="text-zinc-400">Clock</span>
                  <input
                    type="text"
                    value={project.canvas.clock}
                    onChange={(e) => onUpdateCanvas({ clock: e.target.value })}
                    className="w-20 bg-transparent text-right font-mono text-white focus:outline-none"
                  />
                </label>
              </div>
            )}

            {section === 2 && (
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                {(['StageOS', 'Retro', 'Office', 'Studio'] as OSThemeId[]).map((th) => (
                  <button
                    key={th}
                    onClick={() => onUpdateSettings({ osTheme: th })}
                    className={`p-3 rounded-xl border text-left cursor-pointer ${
                      project.settings.osTheme === th
                        ? 'bg-[#252832] border-white text-white'
                        : 'bg-[#121317] border-[#272932] text-zinc-300'
                    }`}
                  >
                    <div className="font-semibold">{th}</div>
                    <div className="text-[10px] text-zinc-400 mt-0.5">Desktop & window chrome</div>
                  </button>
                ))}
              </div>
            )}

            {section === 5 && (
              <div className="flex flex-col gap-3 text-xs">
                <label className="flex items-center justify-between">
                  <span className="text-zinc-300">Close at end</span>
                  <input
                    type="checkbox"
                    checked={project.settings.closeAtEnd}
                    onChange={(e) => onUpdateSettings({ closeAtEnd: e.target.checked })}
                  />
                </label>
                <label className="flex items-center justify-between">
                  <span className="text-zinc-300">Title bar height ({project.settings.titleBarHeight} px)</span>
                  <input
                    type="range"
                    min={28}
                    max={64}
                    value={project.settings.titleBarHeight}
                    onChange={(e) => onUpdateSettings({ titleBarHeight: Number(e.target.value) })}
                  />
                </label>
                <label className="flex items-center justify-between">
                  <span className="text-zinc-300">Corner radius ({project.settings.cornerRadius} px)</span>
                  <input
                    type="range"
                    min={0}
                    max={30}
                    value={project.settings.cornerRadius}
                    onChange={(e) => onUpdateSettings({ cornerRadius: Number(e.target.value) })}
                  />
                </label>
              </div>
            )}

            {section === 7 && (
              <label className="flex items-center justify-between bg-[#121317] p-3 rounded-xl border border-[#272932] text-xs">
                <div>
                  <div className="font-medium text-white">Record player</div>
                  <div className="text-[10px] text-zinc-400">Spins vinyl card during audio clips</div>
                </div>
                <input
                  type="checkbox"
                  checked={project.settings.recordPlayer}
                  onChange={(e) => onUpdateSettings({ recordPlayer: e.target.checked })}
                />
              </label>
            )}

            {section === 8 && (
              <div className="flex flex-col gap-3 text-xs">
                <label className="flex items-center justify-between">
                  <span>Show mouse cursor</span>
                  <input
                    type="checkbox"
                    checked={project.settings.showMouseCursor}
                    onChange={(e) => onUpdateSettings({ showMouseCursor: e.target.checked })}
                  />
                </label>
                <label className="flex items-center justify-between">
                  <span>Cursor size ({project.settings.cursorSize.toFixed(2)}×)</span>
                  <input
                    type="range"
                    min={0.5}
                    max={2.5}
                    step={0.1}
                    value={project.settings.cursorSize}
                    onChange={(e) => onUpdateSettings({ cursorSize: Number(e.target.value) })}
                  />
                </label>
              </div>
            )}

            {section === 9 && (
              <div className="flex flex-col gap-2.5 text-xs">
                <label className="flex items-center justify-between font-semibold">
                  <span>SFX enabled</span>
                  <input
                    type="checkbox"
                    checked={project.settings.sfxEnabled}
                    onChange={(e) => onUpdateSettings({ sfxEnabled: e.target.checked })}
                  />
                </label>
                {(
                  [
                    ['windowOpen', 'Window open'],
                    ['windowClose', 'Window close'],
                    ['mouseClick', 'Mouse click'],
                    ['dragMove', 'Drag / move'],
                    ['typing', 'Typing'],
                  ] as const
                ).map(([key, label]) => (
                  <label
                    key={key}
                    className="flex items-center justify-between bg-[#121317] px-3 py-2 rounded-lg border border-[#272932]"
                  >
                    <span className="text-zinc-300">{label}</span>
                    <input
                      type="checkbox"
                      checked={project.settings.sfxEvents[key]}
                      onChange={(e) =>
                        onUpdateSettings({
                          sfxEvents: { ...project.settings.sfxEvents, [key]: e.target.checked },
                        })
                      }
                    />
                  </label>
                ))}
              </div>
            )}

            {![1, 2, 5, 7, 8, 9].includes(section) && (
              <div className="p-3 rounded-xl bg-[#121317] border border-[#272932] text-xs text-zinc-400">
                {section === 10
                  ? 'Local Auto Edit AI + Opera GX Manus MCP server is active in the Right Inspector (Auto AI tab).'
                  : 'Configured and synced with your local browser project.'}
              </div>
            )}
          </div>

          <div className="pt-4 flex justify-end">
            <button
              onClick={onClose}
              className="px-4 py-1.5 rounded-lg bg-white text-black text-xs font-semibold cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const RenderModal: React.FC<{
  project: ScreenPlayProject;
  onRender: (opts: { format: string; resolution: string; codec: string; fps: number; matte: string }) => void;
  rendering: boolean;
  progress: number;
  onClose: () => void;
}> = ({ project, onRender, rendering, progress, onClose }) => {
  const [format, setFormat] = useState('WebM');
  const [resolution, setResolution] = useState('Native');
  const [codec, setCodec] = useState('VP9');
  const [fps, setFps] = useState<number>(project.canvas.fps);
  const [bitrate, setBitrate] = useState('24 Mb/s');
  const [audio, setAudio] = useState(true);

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-2xl bg-[#191b20] border border-[#2d303a] shadow-2xl p-5 flex flex-col gap-4 text-xs">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-white">Render</h2>
            <p className="text-[11px] text-zinc-400">
              Render source {project.canvas.width}×{project.canvas.height} · {project.duration.toFixed(2)}s
            </p>
          </div>
          <button onClick={onClose} className="text-zinc-400 hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-zinc-400">Format</span>
          <div className="grid grid-cols-5 gap-1.5">
            {['MP4', 'MOV', 'MKV', 'WebM', 'PNG seq'].map((f) => (
              <button
                key={f}
                onClick={() => setFormat(f)}
                className={`py-1.5 rounded-lg border cursor-pointer ${
                  format === f ? 'bg-white text-black border-white font-semibold' : 'bg-[#121317] border-[#272932] text-zinc-300'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-zinc-400">Resolution</span>
          <div className="grid grid-cols-5 gap-1.5">
            {['Native', '1440p', '4K', '×1.5', '×2'].map((r) => (
              <button
                key={r}
                onClick={() => setResolution(r)}
                className={`py-1.5 rounded-lg border cursor-pointer ${
                  resolution === r ? 'bg-white text-black border-white font-semibold' : 'bg-[#121317] border-[#272932] text-zinc-300'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <label className="flex flex-col gap-1">
            <span className="text-zinc-400">Codec</span>
            <select
              value={codec}
              onChange={(e) => setCodec(e.target.value)}
              className="bg-[#121317] border border-[#272932] rounded-lg px-2 py-1.5 text-zinc-200"
            >
              {['H.264', 'HEVC', 'VP9', 'AV1'].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-zinc-400">Frame rate</span>
            <select
              value={fps}
              onChange={(e) => setFps(Number(e.target.value))}
              className="bg-[#121317] border border-[#272932] rounded-lg px-2 py-1.5 text-zinc-200"
            >
              {[24, 30, 60].map((v) => (
                <option key={v} value={v}>
                  {v} fps
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-zinc-400">Bitrate</span>
            <select
              value={bitrate}
              onChange={(e) => setBitrate(e.target.value)}
              className="bg-[#121317] border border-[#272932] rounded-lg px-2 py-1.5 text-zinc-200"
            >
              {['Auto bitrate', '12 Mb/s', '24 Mb/s', '40 Mb/s', '80 Mb/s'].map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </label>
        </div>

        <label className="flex items-center justify-between bg-[#121317] px-3 py-2 rounded-lg border border-[#272932]">
          <span className="text-zinc-300">Include Audio</span>
          <input type="checkbox" checked={audio} onChange={(e) => setAudio(e.target.checked)} />
        </label>

        {rendering && (
          <div className="w-full h-2 rounded-full bg-[#121317] overflow-hidden">
            <div className="h-full bg-emerald-400 transition-all" style={{ width: `${progress}%` }} />
          </div>
        )}

        <div className="flex items-center justify-between gap-2 pt-1">
          <div className="flex gap-1.5">
            <button
              disabled={rendering}
              onClick={() => onRender({ format, resolution, codec, fps, matte: 'black' })}
              className="px-2.5 py-1.5 rounded-lg bg-[#272932] hover:bg-[#323540] text-zinc-300 cursor-pointer"
            >
              Black matte
            </button>
            <button
              disabled={rendering}
              onClick={() => onRender({ format, resolution, codec, fps, matte: 'white' })}
              className="px-2.5 py-1.5 rounded-lg bg-[#272932] hover:bg-[#323540] text-zinc-300 cursor-pointer"
            >
              White matte
            </button>
          </div>
          <button
            disabled={rendering}
            onClick={() => onRender({ format, resolution, codec, fps, matte: 'none' })}
            className="px-4 py-2 rounded-lg bg-white text-black font-semibold flex items-center gap-1.5 hover:bg-zinc-200 disabled:opacity-50 cursor-pointer"
          >
            {rendering ? (
              <span>Rendering {Math.round(progress)}%</span>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" />
                Render video
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
