import React, { memo, useRef } from 'react';
import { Bell, CheckCircle2, Sparkles } from 'lucide-react';
import { ProjectSettings, StageWindow } from '../types';

interface StageWindowViewProps {
  win: StageWindow;
  selected: boolean;
  settings: ProjectSettings;
  shadowCss: string;
  onSelect: (id: string) => void;
  onCommitMove: (id: string, x: number, y: number) => void;
}

export const StageWindowView: React.FC<StageWindowViewProps> = memo(
  ({ win, selected, settings, shadowCss, onSelect, onCommitMove }) => {
    const elRef = useRef<HTMLDivElement | null>(null);

    const handleMouseDown = (e: React.MouseEvent) => {
      e.stopPropagation();
      onSelect(win.id);
      const el = elRef.current;
      const parent = el?.parentElement;
      if (!el || !parent) return;

      const rect = parent.getBoundingClientRect();
      const startX = e.clientX;
      const startY = e.clientY;
      const origX = win.x;
      const origY = win.y;
      let latestX = origX;
      let latestY = origY;

      // Update DOM directly at 60fps without triggering React re-renders per pixel
      const handleMove = (ev: MouseEvent) => {
        const dx = ((ev.clientX - startX) / rect.width) * 100;
        const dy = ((ev.clientY - startY) / rect.height) * 100;
        latestX = Math.max(5, Math.min(95, origX + dx));
        latestY = Math.max(5, Math.min(95, origY + dy));
        el.style.left = `${latestX}%`;
        el.style.top = `${latestY}%`;
      };

      const handleUp = () => {
        window.removeEventListener('mousemove', handleMove);
        window.removeEventListener('mouseup', handleUp);
        if (latestX !== origX || latestY !== origY) {
          onCommitMove(win.id, Math.round(latestX * 10) / 10, Math.round(latestY * 10) / 10);
        }
      };

      window.addEventListener('mousemove', handleMove);
      window.addEventListener('mouseup', handleUp);
    };

    // Media windows NEVER render macOS titlebars or window chrome (CapCut-style full bleed)
    if (win.type === 'media') {
      return (
        <div
          ref={elRef}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(win.id);
          }}
          className="absolute inset-0 w-full h-full bg-black flex items-center justify-center z-10"
        >
          {win.media?.url ? (
            win.media.kind === 'video' ? (
              <video
                src={win.media.url}
                muted
                loop
                autoPlay
                playsInline
                className="w-full h-full object-contain"
                style={{ transform: `scale(${win.mediaScale})` }}
              />
            ) : (
              <img
                src={win.media.url}
                alt={win.media.name}
                className="w-full h-full object-contain"
                style={{ transform: `scale(${win.mediaScale})` }}
              />
            )
          ) : (
            <div className="text-xs text-zinc-500">Drop video or click Record Screen</div>
          )}
        </div>
      );
    }

    const isRetro = settings.osTheme === 'Retro';
    const radius = win.fullscreen ? 0 : win.cornerRadius;

    if (win.type === 'textbox' && win.textbox?.mode === 'Sticky note') {
      const tb = win.textbox;
      return (
        <div
          ref={elRef}
          onMouseDown={handleMouseDown}
          style={{
            left: `${win.x}%`,
            top: `${win.y}%`,
            width: `${win.width}%`,
            height: `${win.height}%`,
            transform: 'translate3d(-50%, -50%, 0)',
            zIndex: win.alwaysOnTop ? 90 : win.zIndex,
            backgroundColor: tb.noteColor,
            color: tb.textColor,
            borderRadius: `${radius}px`,
            boxShadow: shadowCss,
            willChange: 'left, top',
          }}
          className={`absolute overflow-hidden flex flex-col cursor-move ${
            selected ? 'ring-2 ring-violet-400' : ''
          }`}
        >
          {tb.header && (
            <div
              className="h-6 px-3 flex items-center justify-between text-[10px] font-semibold opacity-80"
              style={{ backgroundColor: tb.headerColor }}
            >
              <span>{win.title}</span>
              <span>●</span>
            </div>
          )}
          <div
            className="flex-1 p-3 flex items-center justify-center text-center font-semibold leading-tight"
            style={{ fontSize: `${Math.max(12, tb.textSize * 0.45)}px`, fontFamily: tb.font }}
          >
            {tb.content}
          </div>
        </div>
      );
    }

    return (
      <div
        ref={elRef}
        onMouseDown={handleMouseDown}
        style={{
          left: win.fullscreen ? '50%' : `${win.x}%`,
          top: win.fullscreen ? '50%' : `${win.y}%`,
          width: win.fullscreen ? '100%' : `${win.width}%`,
          height: win.fullscreen ? '100%' : `${win.height}%`,
          transform: 'translate3d(-50%, -50%, 0)',
          zIndex: win.alwaysOnTop ? 90 : win.zIndex,
          borderRadius: `${radius}px`,
          boxShadow: win.fullscreen ? 'none' : shadowCss,
          borderWidth: win.fullscreen ? '0px' : isRetro ? '2px' : '1px',
          borderStyle: 'solid',
          borderColor: isRetro
            ? '#e5e7eb'
            : win.theme === 'Dark'
            ? 'rgba(255,255,255,0.1)'
            : 'rgba(0,0,0,0.12)',
          willChange: 'left, top',
        }}
        className={`absolute overflow-hidden flex flex-col cursor-move ${
          win.theme === 'Dark' ? 'bg-[#191b22] text-zinc-100' : 'bg-white text-zinc-900'
        } ${selected ? 'ring-2 ring-violet-400' : ''}`}
      >
        {win.showTitle && win.style !== 'Bare' && (
          <div
            className={`px-2.5 flex items-center justify-between shrink-0 border-b ${
              isRetro
                ? 'bg-[#000080] text-white border-zinc-300 h-6'
                : win.theme === 'Dark'
                ? 'bg-[#21232d] border-white/10'
                : 'bg-zinc-100 border-zinc-200'
            }`}
            style={{ height: `${Math.max(20, settings.titleBarHeight * 0.48)}px` }}
          >
            <div className="flex items-center gap-1">
              {!isRetro && (
                <>
                  <span className="w-2 h-2 rounded-full bg-rose-500/90" />
                  <span className="w-2 h-2 rounded-full bg-amber-400/90" />
                  <span className="w-2 h-2 rounded-full bg-emerald-500/90" />
                </>
              )}
            </div>
            <span
              className="truncate font-medium opacity-85"
              style={{ fontSize: `${Math.max(9, settings.titleSize * 0.64)}px` }}
            >
              {win.title}
            </span>
            <div className="w-6" />
          </div>
        )}

        <div
          className="flex-1 overflow-hidden relative"
          style={{ borderRadius: `0 0 ${win.contentRoundness}px ${win.contentRoundness}px` }}
        >
          {win.type === 'code' && win.code && (
            <div
              className="w-full h-full bg-[#15171e] text-[#d4d4d8] p-2 flex flex-col justify-between text-[9px] leading-relaxed overflow-hidden"
              style={{ fontFamily: win.code.font || 'monospace' }}
            >
              <div className="overflow-hidden">
                {win.code.content.split('\n').map((line, i) => {
                  const lineNum = i + 1;
                  const isErr = win.code?.errorLines
                    .split(',')
                    .map((s) => Number(s.trim()))
                    .includes(lineNum);
                  return (
                    <div
                      key={i}
                      className={`flex items-center gap-1.5 px-1 rounded-sm ${
                        isErr && win.code?.rowWash ? 'bg-rose-500/15' : ''
                      }`}
                    >
                      {win.code?.lineNumbers && (
                        <span className="w-4 text-right text-zinc-600 select-none shrink-0 flex items-center justify-end gap-0.5">
                          {isErr && win.code?.gutterDot && (
                            <span className="w-1 h-1 rounded-full bg-rose-500 inline-block" />
                          )}
                          {lineNum}
                        </span>
                      )}
                      <span
                        className={`whitespace-pre truncate ${
                          isErr && win.code?.squiggle ? 'underline decoration-wavy decoration-rose-400' : ''
                        }`}
                      >
                        {line}
                      </span>
                    </div>
                  );
                })}
              </div>
              {win.code.statusBar && (
                <div className="pt-1 border-t border-white/10 text-[8px] text-zinc-500 flex justify-between">
                  <span>Ln 10, Col 12 · Tab {win.code.tabWidth}</span>
                  <span>{win.code.language}</span>
                </div>
              )}
            </div>
          )}

          {win.type === 'messaging' && win.messaging && (
            <div
              className={`w-full h-full p-2 flex flex-col justify-between ${
                win.messaging.theme === 'Dark' ? 'bg-[#111318] text-white' : 'bg-[#f5f6f8] text-zinc-900'
              }`}
            >
              <div className="flex flex-col gap-1 overflow-y-auto">
                {win.messaging.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`max-w-[84%] px-2 py-1 rounded-xl text-[9px] leading-snug ${
                      m.sender === 'me' ? 'self-end text-white' : 'self-start bg-zinc-200 text-zinc-900'
                    }`}
                    style={m.sender === 'me' ? { backgroundColor: win.messaging?.bubbleColor } : undefined}
                  >
                    {m.text}
                  </div>
                ))}
              </div>
              <div className="mt-1 px-2 py-0.5 rounded-full bg-black/5 border border-black/10 text-[8px] text-zinc-400">
                iMessage · {win.messaging.contactName}
              </div>
            </div>
          )}

          {win.type === 'figma' && win.figma && (
            <div
              className="w-full h-full p-2.5 flex items-center justify-between gap-2 relative overflow-hidden"
              style={{
                background: 'linear-gradient(135deg, #2dd4bf 0%, #3b82f6 55%, #8b5cf6 100%)',
              }}
            >
              <div className="bg-black/25 border border-white/25 rounded-lg p-2 text-white flex-1">
                <div className="text-[8px] uppercase tracking-wider opacity-80">{win.figma.frame}</div>
                <div className="text-[11px] font-bold mt-0.5">Motion Studio</div>
                <div className="text-[8px] opacity-80 mt-0.5">Figma Live Frame</div>
              </div>
              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-amber-300 to-rose-400 shadow-lg shrink-0" />
            </div>
          )}

          {win.type === 'lottie' && win.lottie && (
            <div
              className="w-full h-full flex flex-col items-center justify-center gap-1"
              style={{ backgroundColor: win.lottie.background }}
            >
              {win.lottie.preset === 'Check Burst' ? (
                <CheckCircle2 className="w-8 h-8 text-emerald-400" />
              ) : (
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-violet-500 to-cyan-400 flex items-center justify-center shadow-lg">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
              )}
              <span className="text-[9px] text-zinc-400">{win.lottie.preset}</span>
            </div>
          )}

          {win.type === 'notifications' && win.notifications && (
            <div
              className="w-full h-full px-2.5 py-1.5 flex items-center gap-2"
              style={{
                backgroundColor: win.notifications.transparent
                  ? 'rgba(44,44,53,0.75)'
                  : win.notifications.toastColor,
                color: win.notifications.textColor,
              }}
            >
              <div className="w-6 h-6 rounded-md bg-violet-600 flex items-center justify-center shrink-0">
                <Bell className="w-3 h-3 text-white" />
              </div>
              <div className="min-w-0 flex-1">
                <div
                  className="flex items-center justify-between text-[8px]"
                  style={{ color: win.notifications.subtextColor }}
                >
                  <span className="font-semibold">{win.notifications.appName}</span>
                  <span>now</span>
                </div>
                <div className="text-[10px] font-semibold truncate">{win.notifications.headline}</div>
                <div className="text-[9px] truncate" style={{ color: win.notifications.subtextColor }}>
                  {win.notifications.body}
                </div>
              </div>
            </div>
          )}

          {win.type === 'textbox' && win.textbox && win.textbox.mode !== 'Sticky note' && (
            <div
              className="w-full h-full p-3 flex items-center justify-center text-center font-bold"
              style={{
                backgroundColor: win.textbox.mode === 'Title screen' ? '#090a0d' : win.textbox.noteColor,
                color: win.textbox.mode === 'Title screen' ? '#ffffff' : win.textbox.textColor,
                fontSize: `${Math.max(11, win.textbox.textSize * 0.45)}px`,
              }}
            >
              {win.textbox.content}
            </div>
          )}

          {win.type === 'media' && (
            <div className="w-full h-full bg-black flex items-center justify-center">
              {win.media?.url ? (
                win.media.kind === 'video' ? (
                  <video
                    src={win.media.url}
                    muted
                    loop
                    autoPlay
                    playsInline
                    className="w-full h-full object-cover"
                    style={{ transform: `scale(${win.mediaScale})` }}
                  />
                ) : (
                  <img
                    src={win.media.url}
                    alt={win.media.name}
                    className="w-full h-full object-cover"
                    style={{ transform: `scale(${win.mediaScale})` }}
                  />
                )
              ) : (
                <div className="text-[11px] text-zinc-400 p-4 text-center">
                  Drop video or click Record Screen
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }
);
