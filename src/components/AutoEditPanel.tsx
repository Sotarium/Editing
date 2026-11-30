import React, { useState } from 'react';
import { Bot, Plug, Send, Download, Sparkles, Copy, Check, AlertCircle } from 'lucide-react';
import { ShotDirective } from '../types';
import { STRICT_MANUS_PROMPT_TEMPLATE } from '../presets';

interface AutoEditPanelProps {
  duration: number;
  onApplyDirectives: (directives: ShotDirective[]) => void;
}

const BUILTIN_MANUS_TRAINED_DIRECTIVES: ShotDirective[] = [
  {
    start: 0.0,
    end: 2.2,
    action: 'zoom_in',
    zoom: 1.55,
    panX: 50,
    panY: 46,
    cameraShake: { enabled: true, intensity: 0.25, frequency: 8 },
    text: { content: 'ScreenPlay Studio', font: 'Figtree', color: '#FFFFFF', style: 'pop_glow', position: 'bottom_center' },
    vfx: ['subtle_vignette'],
    sfx: [{ type: 'whoosh', at: 0.0, volume: 0.8 }, { type: 'pop', at: 0.2, volume: 0.7 }],
    reason: 'Hook punch-in from Manus trained dataset',
  },
  {
    start: 2.4,
    end: 5.2,
    action: 'pan',
    zoom: 1.85,
    panX: 58,
    panY: 40,
    cameraShake: { enabled: false, intensity: 0, frequency: 0 },
    text: { content: 'Live Code & Messaging', font: 'Inter Black', color: '#FFEF9F', style: 'slide_in', position: 'top_center' },
    vfx: ['motion_blur'],
    sfx: [{ type: 'click', at: 2.5, volume: 0.7 }],
    reason: 'Detail inspection sweep',
  },
  {
    start: 5.5,
    end: 8.5,
    action: 'reset',
    zoom: 1.0,
    panX: 50,
    panY: 50,
    cameraShake: { enabled: false, intensity: 0, frequency: 0 },
    vfx: [],
    sfx: [{ type: 'whoosh', at: 5.5, volume: 0.6 }],
    reason: 'Full desktop reveal',
  },
];

export const AutoEditPanel: React.FC<AutoEditPanelProps> = ({ duration, onApplyDirectives }) => {
  const [mcpStatus, setMcpStatus] = useState<'idle' | 'connected' | 'error'>('idle');
  const [mcpMessage, setMcpMessage] = useState<string>('Ready (Manus dataset loaded locally)');
  const [prompt, setPrompt] = useState<string>(() => STRICT_MANUS_PROMPT_TEMPLATE(duration || 10));
  const [shotJson, setShotJson] = useState<string>(() =>
    JSON.stringify(BUILTIN_MANUS_TRAINED_DIRECTIVES, null, 2)
  );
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
        setMcpMessage(data.hint || data.error || 'No manus.im tab found');
      }
    } catch {
      setMcpStatus('error');
      setMcpMessage('Local MCP bridge offline (run npm run mcp locally).');
    } finally {
      setBusy(false);
    }
  };

  const handleSendToManus = async () => {
    setBusy(true);
    try {
      const data = await callMcp('send_prompt_to_manus', { prompt, duration });
      setMcpMessage(data.ok ? 'Prompt injected into manus.im!' : data.error || 'Failed to inject');
    } catch {
      setMcpMessage('Local MCP bridge offline.');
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
        setMcpMessage('Fetched & saved Manus shot list!');
      } else {
        setMcpMessage(data.error || 'No JSON array found in manus.im yet.');
      }
    } catch {
      setMcpMessage('Local MCP bridge offline.');
    } finally {
      setBusy(false);
    }
  };

  const applyJsonDirectives = (raw: string) => {
    try {
      const match = raw.match(/\[[\s\S]*\]/);
      const parsed: ShotDirective[] = JSON.parse(match ? match[0] : raw);
      onApplyDirectives(parsed);
      setMcpMessage(`Applied ${parsed.length} AI directives (zoom, pan, shake, text, VFX, SFX).`);
    } catch {
      setMcpMessage('Invalid JSON array.');
    }
  };

  const handleLocalAutoEdit = async () => {
    try {
      const learned = await callMcp('get_learned_demos');
      if (learned?.ok && Array.isArray(learned.demos) && learned.demos.length > 0) {
        const latest = learned.demos[learned.demos.length - 1];
        setShotJson(latest.raw);
        applyJsonDirectives(latest.raw);
        return;
      }
    } catch {
      // Use built-in Manus-trained directives when hosted remotely on Vercel
    }
    const json = JSON.stringify(BUILTIN_MANUS_TRAINED_DIRECTIVES, null, 2);
    setShotJson(json);
    applyJsonDirectives(json);
  };

  return (
    <div className="flex flex-col gap-3 text-[11px]">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 font-semibold text-violet-300">
          <Bot className="w-3.5 h-3.5" />
          <span>Auto Edit AI Agent</span>
        </div>
        <span
          className={`px-2 py-0.5 rounded-full text-[10px] ${
            mcpStatus === 'connected'
              ? 'bg-emerald-500/20 text-emerald-300'
              : 'bg-[#272932] text-zinc-300'
          }`}
        >
          {mcpStatus === 'connected' ? 'Opera GX Live' : 'Local AI'}
        </span>
      </div>

      <button
        onClick={handleLocalAutoEdit}
        className="w-full py-2 rounded-lg bg-white text-black font-semibold flex items-center justify-center gap-1.5 hover:bg-zinc-200 cursor-pointer"
      >
        <Sparkles className="w-3.5 h-3.5" />
        Auto-Edit Full Project
      </button>

      <div className="p-2 rounded-lg bg-[#121317] border border-[#272932] flex flex-col gap-2">
        <button
          onClick={handleConnectOpera}
          disabled={busy}
          className="w-full py-1.5 rounded-md bg-violet-600 hover:bg-violet-500 text-white font-medium flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          <Plug className="w-3 h-3" />
          Connect Opera GX (manus.im)
        </button>
        <div className="flex items-start gap-1.5 text-[10px] text-zinc-400">
          <AlertCircle className="w-3 h-3 shrink-0 mt-0.5" />
          <span>{mcpMessage}</span>
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between text-zinc-400">
          <span>Manus Prompt</span>
          <button
            onClick={() => {
              navigator.clipboard.writeText(prompt);
              setCopied(true);
              setTimeout(() => setCopied(false), 1200);
            }}
            className="flex items-center gap-1 hover:text-white cursor-pointer"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
        </div>
        <textarea
          rows={3}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          className="w-full rounded-lg bg-[#121317] border border-[#272932] p-2 font-mono text-[10px] text-zinc-200 focus:outline-none"
        />
        <div className="grid grid-cols-2 gap-1.5">
          <button
            onClick={handleSendToManus}
            disabled={busy}
            className="py-1.5 rounded-md bg-[#272932] hover:bg-[#323540] text-zinc-200 flex items-center justify-center gap-1 cursor-pointer"
          >
            <Send className="w-3 h-3" /> Send
          </button>
          <button
            onClick={handleReadFromManus}
            disabled={busy}
            className="py-1.5 rounded-md bg-[#272932] hover:bg-[#323540] text-zinc-200 flex items-center justify-center gap-1 cursor-pointer"
          >
            <Download className="w-3 h-3" /> Read Shots
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <span className="text-zinc-400">Shot Directives JSON</span>
        <textarea
          rows={5}
          value={shotJson}
          onChange={(e) => setShotJson(e.target.value)}
          className="w-full rounded-lg bg-[#121317] border border-[#272932] p-2 font-mono text-[10px] text-zinc-200 focus:outline-none"
        />
        <button
          onClick={() => applyJsonDirectives(shotJson)}
          className="py-1.5 rounded-md bg-emerald-600 hover:bg-emerald-500 text-white font-medium cursor-pointer"
        >
          Apply Shot Directives
        </button>
      </div>
    </div>
  );
};
