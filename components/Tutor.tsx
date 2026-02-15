import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, Loader2, MessageCircleQuestion } from 'lucide-react';
import { AgentMessage } from '../types';

const SAMPLE_QUESTIONS = [
    "How do agents talk to each other?",
    "Why use files instead of Redis?",
    "What happens if a file gets stuck?",
    "How does the Heartbeat work?",
    "Explain the 'Actor Model' concept."
];

const Tutor: React.FC = () => {
  const [messages, setMessages] = useState<AgentMessage[]>([
    { role: 'model', text: "I am the System Architect AI. Ask me how TinyClaw handles race conditions, why we use file queues, or how to implement the actor model.", timestamp: new Date() }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (textOverride?: string) => {
    const textToSend = textOverride || input;
    if (!textToSend.trim() || isLoading) return;

    const userMsg: AgentMessage = { role: 'user', text: textToSend, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const runtimeEnv = (typeof import.meta !== 'undefined' ? (import.meta as any).env : undefined) || {};
      const apiKey = runtimeEnv.VITE_OPENROUTER_API_KEY;
      if (!apiKey) {
        throw new Error("OpenRouter API key not configured. Set VITE_OPENROUTER_API_KEY in .env.local and restart dev server.");
      }
      
      const systemPrompt = `
      You are an expert Senior Backend Engineer explaining the 'TinyClaw' project architecture.
      TinyClaw is a bash/typescript based agent orchestration system.
      
      Key Architectural Concepts to explain:
      1. File-based Queues: Used for atomicity and simplicity over Redis. No race conditions because file moves are atomic.
      2. Agent Isolation: Each agent has its own directory and .claude config context.
      3. Actor Model: Agents communicate by sending messages to other agents' queues, not via direct function calls.
      4. Polling: The 'queue-processor.ts' polls the directory every 1s.
      
      Keep answers concise, technical but accessible to students, and strictly relevant to distributed systems engineering.
      `;

      const model = runtimeEnv.VITE_OPENROUTER_MODEL;
      if (!model) {
        throw new Error("OpenRouter model not configured. Set VITE_OPENROUTER_MODEL in .env.local and restart dev server.");
      }

      const referer = runtimeEnv.VITE_OPENROUTER_SITE_URL;
      const title = runtimeEnv.VITE_OPENROUTER_SITE_NAME;
      const fallbackModels = String(runtimeEnv.VITE_OPENROUTER_FALLBACK_MODELS || '')
        .split(',')
        .map((entry: string) => entry.trim())
        .filter((entry: string) => entry.length > 0);

      const modelsToTry = [model, ...fallbackModels.filter((m: string) => m !== model)];
      let text = '';
      let lastError = '';

      for (const modelToTry of modelsToTry) {
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`,
            ...(referer ? { 'HTTP-Referer': referer } : {}),
            ...(title ? { 'X-Title': title } : {})
          },
          body: JSON.stringify({
            model: modelToTry,
            max_tokens: 500,
            messages: [
              { role: 'system', content: systemPrompt },
              { role: 'user', content: userMsg.text }
            ]
          })
        });

        if (response.ok) {
          const data = await response.json();
          text = data?.choices?.[0]?.message?.content || "I couldn't process that request.";
          break;
        }

        const errorText = await response.text();
        let detailedError = errorText;
        try {
          const parsed = JSON.parse(errorText);
          detailedError =
            parsed?.error?.metadata?.raw ||
            parsed?.error?.message ||
            parsed?.message ||
            errorText;
        } catch {
          // Keep raw error text when response is not JSON.
        }

        lastError = `OpenRouter ${response.status} on ${modelToTry}: ${detailedError}`;
        const shouldTryFallback = response.status === 400 && /provider returned error/i.test(detailedError);
        if (!shouldTryFallback) {
          throw new Error(lastError);
        }
      }

      if (!text) {
        throw new Error(lastError || 'OpenRouter request failed with no successful fallback model.');
      }

      setMessages(prev => [...prev, { role: 'model', text, timestamp: new Date() }]);
    } catch (error) {
      console.error(error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown OpenRouter error';
      setMessages(prev => [...prev, { role: 'model', text: `OpenRouter error: ${errorMessage}`, timestamp: new Date() }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[600px] bg-slate-900 rounded-xl border border-slate-700 overflow-hidden">
      <div className="bg-slate-800 p-4 border-b border-slate-700 flex items-center justify-between">
        <div className="flex items-center gap-2 text-emerald-400 font-bold">
            <Sparkles className="w-5 h-5" />
            <span>Architect AI</span>
        </div>
        <span className="text-xs text-slate-500 font-mono">OpenRouter</span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-900/50">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-slate-700' : 'bg-emerald-600/20'}`}>
                {msg.role === 'user' ? <User size={16} /> : <Bot size={16} className="text-emerald-400" />}
            </div>
            <div className={`p-3 rounded-lg max-w-[80%] text-sm leading-relaxed ${
                msg.role === 'user' ? 'bg-slate-700 text-slate-100' : 'bg-slate-800 text-slate-300 border border-slate-700'
            }`}>
                {msg.text}
            </div>
          </div>
        ))}
        {isLoading && (
             <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-emerald-600/20 flex items-center justify-center shrink-0">
                    <Loader2 size={16} className="text-emerald-400 animate-spin" />
                </div>
                 <div className="p-3 rounded-lg bg-slate-800 border border-slate-700">
                    <span className="text-xs text-slate-500">Thinking...</span>
                 </div>
             </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Questions */}
      <div className="px-4 pb-2 pt-2 bg-slate-900 border-t border-slate-800 overflow-x-auto whitespace-nowrap">
          <div className="flex gap-2">
            {SAMPLE_QUESTIONS.map((q, i) => (
                <button 
                    key={i}
                    onClick={() => handleSend(q)}
                    disabled={isLoading}
                    className="text-xs bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-slate-700 px-3 py-1.5 rounded-full transition-colors flex items-center gap-1.5"
                >
                    <MessageCircleQuestion size={12} />
                    {q}
                </button>
            ))}
          </div>
      </div>

      <div className="p-4 bg-slate-800 border-t border-slate-700">
        <div className="flex gap-2">
            <input 
                type="text" 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask about race conditions, queues, or agent isolation..."
                className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-sm text-slate-200 focus:outline-none focus:border-emerald-500 transition-colors"
            />
            <button 
                onClick={() => handleSend()}
                disabled={isLoading}
                className="bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg p-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
                <Send size={18} />
            </button>
        </div>
      </div>
    </div>
  );
};

export default Tutor;