import React, { useState } from 'react';
import { Bot, Plug, Send, Download, Sparkles, Copy, Check, AlertCircle } from 'lucide-react';
import { CutSegment, ShotDirective, ZoomKeyframe } from '../types';
import { STRICT_MANUS_PROMPT_TEMPLATE } from '../presets';

interface AutoEditPanelProps {
  duration: number;
  onApplyDirectives: (keyframes: ZoomKeyframe[], cuts: CutSegment[]) => void;
}

export const AutoEditPanel: React.FC<AutoEditPanelProps> = ({ duration, onApplyDirectives }) => {
  const [mcpStatus, setMcpStatus] = useState<'idle' | 'connected' | 'error'>('idle');
  const [mcpMessage, setMcpMessage] = useState<string>('Not connected to Opera GX');
  const [prompt, setPrompt] = useState<string>(() => STRICT_MANUS_PROMPT_TEMPLATE(duration || 15));
  const [shotJson, setShotJson] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);

  const callMcp = async (name: string, args: Record<string, unknown> = {}) => {
    const res = await fetch('/api/mcp/call', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, arguments: args }),
    });
    return res.json();
  };

  const handleConnectOpera = async () => {
    setBusy(true);
    try {
      const data = await callMcp('connect_opera_gx_manus', { cdpPort: 9222 });
      if (data.connected) {
        setMcpStatus('connected');
        setMcpMessage(`Connected: ${data.tab?.title || 'manus.im'}`);
      } else {
        setMcpStatus('error');
        setMcpMessage(data.hint || data.error || 'Could not find manus.im tab');
      }
    } catch {
      setMcpStatus('error');
      setMcpMessage('MCP Bridge offline. Run: npm run mcp');
    } finally {
      setBusy(false);
    }
  };

  const handleSendToManus = async () => {
    setBusy(true);
    try {
      const currentPrompt = prompt || STRICT_MANUS_PROMPT_TEMPLATE(duration || 15);
      const data = await callMcp('send_prompt_to_manus', {
        prompt: currentPrompt,
        duration,
      });
      if (data.ok) {
        setMcpMessage('Prompt injected into manus.im tab on Opera GX.');
      } else {
        setMcpMessage(data.error || data.reason || 'Failed to inject prompt.');
      }
    } catch {
      setMcpMessage('MCP Bridge offline. Run: npm run mcp');
    } finally {
      setBusy(false);
    }
  };

  const handleReadFromManus = async () => {
    setBusy(true);
    try {
      const data = await callMcp('read_manus_shot_list');
      if (data.ok && data.raw) {
        setShotJson(data.raw);
        setMcpMessage('Fetched shot list from manus.im!');
      } else {
        setMcpMessage(data.error || 'No JSON shot list found in manus.im yet.');
      }
    } catch {
      setMcpMessage('MCP Bridge offline. Run: npm run mcp');
    } finally {
      setBusy(false);
    }
  };

  const applyJsonDirectives = (raw: string) => {
    try {
      const match = raw.match(/\[[\s\S]*\]/);
      const parsed: ShotDirective[] = JSON.parse(match ? match[0] : raw);
      const keyframes: ZoomKeyframe[] = [];
      const cuts: CutSegment[] = [];

      parsed.forEach((d, idx) => {
        if (d.action === 'cut') {
          cuts.push({
            id: `cut-${Date.now()}-${idx}`,
            startTime: Number(d.start) || 0,
            endTime: Number(d.end) || 0,
            label: d.reason || 'Auto Cut',
          });
        } else {
          keyframes.push({
            id: `kf-${Date.now()}-${idx}`,
            startTime: Number(d.start) || 0,
            endTime: Number(d.end) || 0,
            zoom: d.action === 'reset' ? 1 : Math.min(3, Math.max(1, Number(d.zoom) || 1.5)),
            panX: Math.min(100, Math.max(0, Number(d.panX) ?? 50)),
            panY: Math.min(100, Math.max(0, Number(d.panY) ?? 50)),
            easing: 'smooth',
            reason: d.reason,
          });
        }
      });

      onApplyDirectives(keyframes, cuts);
      setMcpMessage(`Applied ${keyframes.length} zoom keyframes & ${cuts.length} cuts.`);
    } catch {
      setMcpMessage('Invalid JSON shot list. Ensure it is a valid JSON array.');
    }
  };

  const handleLocalAutoEdit = async () => {
    const dur = duration > 0 ? duration : 12;
    try {
      const learned = await callMcp('get_learned_demos');
      if (learned?.ok && Array.isArray(learned.demos) && learned.demos.length > 0) {
        const latest = learned.demos[learned.demos.length - 1];
        setShotJson(latest.raw);
        applyJsonDirectives(latest.raw);
        setMcpMessage(`Applied learned Manus demo (${learned.count} saved locally).`);
        return;
      }
    } catch {
      // Fallback to built-in local heuristic if MCP bridge is not running
    }
    const sample: ShotDirective[] = [
      { start: 0.5, end: Math.min(dur, 3.2), zoom: 1.55, panX: 48, panY: 42, action: 'zoom_in', reason: 'Opening focus' },
      { start: Math.min(dur, 3.8), end: Math.min(dur, 7.0), zoom: 1.85, panX: 62, panY: 35, action: 'pan', reason: 'Detail inspection' },
      { start: Math.min(dur, 7.5), end: Math.min(dur, 10.5), zoom: 1.0, panX: 50, panY: 50, action: 'reset', reason: 'Full context reveal' },
    ];
    const json = JSON.stringify(sample, null, 2);
    setShotJson(json);
    applyJsonDirectives(json);
  };

  const copyPrompt = () => {
    navigator.clipboard.writeText(prompt);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="flex flex-col gap-3 text-xs">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 font-medium text-violet-300">
          <Bot className="w-4 h-4" />
          <span>Auto Edit AI Agent (Local MCP)</span>
        </div>
        <span
          className={`px-2 py-0.5 rounded-full text-[10px] font-medium ${
            mcpStatus === 'connected'
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
              : mcpStatus === 'error'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
              : 'bg-zinc-800 text-zinc-400'
          }`}
        >
          {mcpStatus === 'connected' ? 'Opera GX Live' : 'Local'}
        </span>
      </div>

      <div className="p-2.5 rounded-lg bg-zinc-900/80 border border-zinc-800 flex flex-col gap-2">
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={handleConnectOpera}
            disabled={busy}
            className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-md bg-violet-600 hover:bg-violet-500 text-white font-medium transition cursor-pointer disabled:opacity-50"
          >
            <Plug className="w-3.5 h-3.5" />
            Connect Opera GX (manus.im)
          </button>
        </div>
        <div className="flex items-start gap-1.5 text-[11px] text-zinc-400">
          <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-zinc-500" />
          <span>{mcpMessage}</span>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between">
          <span className="text-zinc-400 font-medium">Strict Manus AI Training Prompt</span>
          <button
            onClick={copyPrompt}
            className="flex items-center gap-1 text-[11px] text-zinc-400 hover:text-zinc-200 cursor-pointer"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          rows={4}
          className="w-full rounded-lg bg-zinc-900 border border-zinc-800 p-2 text-[11px] text-zinc-200 focus:outline-none focus:border-violet-500 resize-none font-mono"
        />
        <div className="grid grid-cols-2 gap-1.5">
          <button
            onClick={handleSendToManus}
            disabled={busy}
            className="flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-md bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition cursor-pointer"
          >
            <Send className="w-3 h-3" />
            Send to Manus
          </button>
          <button
            onClick={handleReadFromManus}
            disabled={busy}
            className="flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-md bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition cursor-pointer"
          >
            <Download className="w-3 h-3" />
            Read Shots
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-zinc-400 font-medium">Shot Directives JSON</span>
        <textarea
          value={shotJson}
          onChange={(e) => setShotJson(e.target.value)}
          placeholder='Paste Manus AI JSON shot list here...'
          rows={4}
          className="w-full rounded-lg bg-zinc-900 border border-zinc-800 p-2 text-[11px] text-zinc-200 focus:outline-none focus:border-violet-500 resize-none font-mono"
        />
        <div className="grid grid-cols-2 gap-1.5">
          <button
            onClick={() => applyJsonDirectives(shotJson)}
            disabled={!shotJson.trim()}
            className="flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-md bg-emerald-600/90 hover:bg-emerald-500 text-white font-medium transition cursor-pointer disabled:opacity-40"
          >
            Apply Shots
          </button>
          <button
            onClick={handleLocalAutoEdit}
            className="flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-md bg-violet-500/20 hover:bg-violet-500/30 text-violet-300 border border-violet-500/30 font-medium transition cursor-pointer"
          >
            <Sparkles className="w-3 h-3" />
            Local Auto-Edit
          </button>
        </div>
      </div>
    </div>
  );
};
