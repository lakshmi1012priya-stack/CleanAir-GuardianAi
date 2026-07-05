import React, { useState, useRef, useEffect } from 'react';
import { 
  MessageSquare, Brain, X, Send, RefreshCw, HelpCircle, 
  Sparkles, ShieldCheck, User, Compass, Zap
} from 'lucide-react';
import { ChatMessage, AirMetrics, LocationGPS } from '../types';

interface AIChatBotProps {
  currentAqi: number;
  healthProfile: string;
  isBluetoothConnected: boolean;
  gpsName: string;
  metrics: AirMetrics;
}

export default function AIChatBot({
  currentAqi,
  healthProfile,
  isBluetoothConnected,
  gpsName,
  metrics
}: AIChatBotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-msg',
      role: 'assistant',
      text: `Hello! I am your **CleanAir Guardian AI**. I monitor your real-time GPS locations, live ESP32 Bluetooth sensor logs, and municipal alerts. Ask me anything about current microclimate conditions, safety routes, or environmental predictions.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const sendMessage = async (userText: string) => {
    if (!userText.trim()) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      role: 'user',
      text: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMsg].map(m => ({ role: m.role, text: m.text })),
          healthProfile,
          currentAqi,
          bluetoothConnected: isBluetoothConnected,
          metrics,
          location: gpsName
        })
      });

      const data = await response.json();
      
      const assistantMsg: ChatMessage = {
        id: `ast-${Date.now()}`,
        role: 'assistant',
        text: data.text || "I was unable to analyze your query. Please retry.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, assistantMsg]);
    } catch (e) {
      console.error(e);
      setMessages(prev => [...prev, {
        id: `err-${Date.now()}`,
        role: 'assistant',
        text: "Apologies, my satellite communication link is experiencing transient delays. Please check your network context and try again.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const templates = [
    "Should I go jogging now?",
    "Do I need an N95 mask?",
    "Is my indoor air safety score good?",
    "Which route is cleaner?"
  ];

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans">
      
      {/* FLOATING SPHERICAL TRIGGER BUTTON */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="relative group w-14 h-14 bg-gradient-to-tr from-emerald-400 via-cyan-400 to-indigo-500 hover:scale-110 active:scale-95 text-slate-950 rounded-full flex items-center justify-center shadow-2xl transition-all duration-300 cursor-pointer border border-white/10"
          id="floating-ai-trigger"
        >
          {/* Pulsing ring */}
          <span className="absolute -inset-1.5 rounded-full bg-gradient-to-r from-emerald-400 to-indigo-500 blur opacity-40 animate-pulse group-hover:opacity-60"></span>
          <Brain className="w-6 h-6 animate-pulse text-slate-950 relative z-10" />
          
          {/* Badge indicator */}
          <span className="absolute top-0 right-0 w-3 h-3 bg-red-500 border-2 border-slate-950 rounded-full"></span>
        </button>
      )}

      {/* EXPANDABLE CHAT BOX TERMINAL */}
      {isOpen && (
        <div 
          className="w-80 sm:w-96 h-[480px] bg-slate-900/95 backdrop-blur-xl border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col justify-between"
          id="floating-ai-chatbox"
        >
          {/* TERMINAL HEADER */}
          <div className="bg-gradient-to-r from-slate-900 to-slate-950 p-4 border-b border-slate-800/80 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 bg-gradient-to-tr from-emerald-400 to-cyan-400 rounded-lg flex items-center justify-center text-slate-950 shadow-md">
                <Brain className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-extrabold text-white flex items-center gap-1">
                  CleanAir Guardian AI
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                </h4>
                <p className="text-[9px] font-mono text-slate-400">Microclimate Health Coprocessor</p>
              </div>
            </div>
            <button 
              onClick={() => setIsOpen(false)}
              className="text-slate-400 hover:text-white transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* MESSAGES CONSOLE */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-950/20">
            {messages.map(msg => {
              const isUsr = msg.role === 'user';
              return (
                <div key={msg.id} className={`flex items-start gap-2.5 ${isUsr ? 'flex-row-reverse' : ''}`}>
                  <div className={`w-6 h-6 rounded-md flex items-center justify-center text-[10px] shrink-0 ${
                    isUsr ? 'bg-indigo-500 text-white' : 'bg-emerald-400/10 text-emerald-400'
                  }`}>
                    {isUsr ? <User className="w-3.5 h-3.5" /> : <Brain className="w-3.5 h-3.5" />}
                  </div>

                  <div className={`max-w-[80%] rounded-2xl p-3 text-xs leading-relaxed ${
                    isUsr 
                      ? 'bg-indigo-600/90 text-white rounded-tr-none' 
                      : 'bg-slate-900/95 border border-slate-850 text-slate-200 rounded-tl-none'
                  }`}>
                    {/* Render basic Markdown (like bolding and lists) */}
                    <div className="space-y-1">
                      {msg.text.split('\n').map((line, lidx) => {
                        let text = line;
                        // Replace double asterisk **text** with bold
                        const boldRegex = /\*\*(.*?)\*\*/g;
                        const matchBold = text.match(boldRegex);
                        let elements: React.ReactNode = text;

                        if (matchBold) {
                          const parts = text.split(/\*\*(.*?)\*\*/g);
                          elements = parts.map((part, pidx) => pidx % 2 === 1 ? <strong key={pidx} className="text-white font-extrabold">{part}</strong> : part);
                        }

                        // basic bullet formatting
                        if (text.startsWith('- ') || text.startsWith('* ')) {
                          return <li key={lidx} className="list-disc pl-1 ml-4 text-slate-300">{elements}</li>;
                        }

                        return <p key={lidx}>{elements}</p>;
                      })}
                    </div>
                    <span className="text-[8px] font-mono text-slate-500 block text-right mt-1.5 uppercase">
                      {msg.timestamp}
                    </span>
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="flex items-start gap-2.5">
                <div className="w-6 h-6 rounded-md bg-emerald-400/10 text-emerald-400 flex items-center justify-center text-[10px] shrink-0 animate-spin">
                  <RefreshCw className="w-3.5 h-3.5" />
                </div>
                <div className="max-w-[80%] bg-slate-900/80 border border-slate-850 rounded-2xl rounded-tl-none p-3">
                  <p className="text-xs text-slate-400 animate-pulse">Gemini 3.5-flash synthesizing microclimatic vectors...</p>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* QUICK PROMPTS SLIDE */}
          {messages.length === 1 && (
            <div className="px-4 py-2 border-t border-slate-900 bg-slate-950/60">
              <span className="text-[8px] font-mono text-slate-500 uppercase tracking-widest block mb-1.5">QUICK TEMPLATES</span>
              <div className="flex flex-wrap gap-1.5">
                {templates.map((tpl, tidx) => (
                  <button
                    key={tidx}
                    onClick={() => sendMessage(tpl)}
                    className="text-[9px] font-mono bg-slate-900 hover:bg-slate-850 hover:text-white text-slate-400 py-1 px-2 border border-slate-800 rounded-lg text-left"
                  >
                    {tpl}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* INPUT FORM PANEL */}
          <form onSubmit={handleFormSubmit} className="p-3 border-t border-slate-800 bg-slate-900/90 flex gap-2">
            <input
              type="text"
              placeholder="Ask me should you go outside..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="flex-1 bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="bg-emerald-400 hover:bg-emerald-300 disabled:opacity-50 text-slate-950 w-9 h-9 rounded-xl flex items-center justify-center transition shrink-0 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

        </div>
      )}

    </div>
  );
}
