import React from 'react';
import { Cloud, Server, Database, Box, Cpu, FileText, ArrowLeftRight, Terminal } from 'lucide-react';

const TechStackArchitecture: React.FC = () => {
  return (
    <div className="max-w-6xl mx-auto space-y-12 pb-12">
        <div className="text-center space-y-4">
            <h2 className="text-3xl font-bold text-white">Technical Stack Architecture</h2>
            <p className="text-slate-400">A breakdown of the services, runtimes, and technologies powering TinyClaw.</p>
        </div>

        <div className="relative p-8 bg-slate-900/50 border border-slate-800 rounded-xl overflow-hidden">
             
             {/* Background Grid */}
             <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 pointer-events-none"></div>

             {/* Layer 1: External Inputs */}
             <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 relative z-10">
                
                {/* Column 1: Channels */}
                <div className="space-y-4">
                    <h4 className="text-center text-xs font-bold uppercase text-slate-500 tracking-wider mb-4">External Channels</h4>
                    <div className="p-4 bg-indigo-900/20 border border-indigo-500/30 rounded-lg flex flex-col items-center gap-2 text-indigo-300">
                        <Cloud size={24} />
                        <span className="font-bold">Discord API</span>
                    </div>
                    <div className="p-4 bg-sky-900/20 border border-sky-500/30 rounded-lg flex flex-col items-center gap-2 text-sky-300">
                        <Cloud size={24} />
                        <span className="font-bold">Telegram API</span>
                    </div>
                </div>

                {/* Arrow Column */}
                <div className="hidden lg:flex flex-col justify-center items-center text-slate-600">
                    <ArrowLeftRight size={24} />
                    <span className="text-xs mt-2">HTTP / WS</span>
                </div>

                {/* Column 2: Client Interface (Node.js) */}
                <div className="space-y-4">
                    <h4 className="text-center text-xs font-bold uppercase text-slate-500 tracking-wider mb-4">Interface Layer (Node.js)</h4>
                    <div className="p-6 bg-slate-800 border border-slate-700 rounded-xl relative group hover:border-emerald-500/50 transition-colors">
                        <div className="absolute -top-3 left-4 bg-slate-900 px-2 text-xs font-mono text-emerald-500 border border-slate-700 rounded">discord-client.ts</div>
                        <p className="text-sm text-slate-400 text-center">Stateless event listener. Transforms Webhooks -&gt; JSON Files.</p>
                    </div>
                    <div className="p-6 bg-slate-800 border border-slate-700 rounded-xl relative">
                        <div className="absolute -top-3 left-4 bg-slate-900 px-2 text-xs font-mono text-emerald-500 border border-slate-700 rounded">telegram-client.ts</div>
                        <p className="text-sm text-slate-400 text-center">Polls updates. Writes to queue.</p>
                    </div>
                </div>

                {/* Column 3: The Brain (File System) */}
                <div className="lg:col-span-2 space-y-4">
                    <h4 className="text-center text-xs font-bold uppercase text-slate-500 tracking-wider mb-4">Core Infrastructure (Local FS)</h4>
                    <div className="p-8 bg-slate-950 border-2 border-slate-800 border-dashed rounded-xl relative h-full flex flex-col justify-center">
                        <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-slate-900 px-4 py-1 text-sm font-bold text-white border border-slate-800 rounded-full flex items-center gap-2">
                             <Database size={14} className="text-emerald-400"/> ~/.tinyclaw
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                             <div className="p-4 bg-slate-900 rounded border border-slate-800 text-center">
                                <div className="text-xs font-mono text-blue-400 mb-1">/queue/incoming</div>
                                <div className="text-[10px] text-slate-500">Raw JSON payloads</div>
                             </div>
                             <div className="p-4 bg-slate-900 rounded border border-slate-800 text-center">
                                <div className="text-xs font-mono text-purple-400 mb-1">/queue/processing</div>
                                <div className="text-[10px] text-slate-500">Locked/Active tasks</div>
                             </div>
                             <div className="col-span-2 p-4 bg-slate-900 rounded border border-slate-800 text-center flex items-center justify-center gap-4">
                                <div>
                                    <div className="text-xs font-mono text-orange-400 mb-1">/agents/{'{name}'}</div>
                                    <div className="text-[10px] text-slate-500">Isolated Contexts</div>
                                </div>
                                <ArrowLeftRight size={16} className="text-slate-600" />
                                <div className="flex flex-col items-center">
                                    <Cpu size={24} className="text-emerald-500" />
                                    <span className="text-[10px] font-bold text-emerald-500">Queue Processor</span>
                                </div>
                             </div>
                        </div>
                    </div>
                </div>

             </div>

             {/* Layer 2: Intelligence & Runtime */}
             <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-8 pt-8 border-t border-slate-800">
                
                <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700">
                    <h5 className="text-white font-bold flex items-center gap-2 mb-3">
                        <Box size={18} className="text-blue-400" /> Containerization
                    </h5>
                    <ul className="text-sm text-slate-400 space-y-2">
                        <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div> Docker (Node:18-slim)</li>
                        <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div> Multi-stage build</li>
                        <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-blue-500 rounded-full"></div> Volume mount for persistence</li>
                    </ul>
                </div>

                <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700">
                    <h5 className="text-white font-bold flex items-center gap-2 mb-3">
                        <Terminal size={18} className="text-emerald-400" /> Process Management
                    </h5>
                    <ul className="text-sm text-slate-400 space-y-2">
                        <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div> tmux session handling</li>
                        <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div> Bash daemon watchdog</li>
                        <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div> Cron heartbeat</li>
                    </ul>
                </div>

                <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700">
                    <h5 className="text-white font-bold flex items-center gap-2 mb-3">
                        <Cpu size={18} className="text-purple-400" /> AI Inference
                    </h5>
                    <ul className="text-sm text-slate-400 space-y-2">
                        <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-purple-500 rounded-full"></div> Google Gemini 1.5 Pro</li>
                        <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-purple-500 rounded-full"></div> Google Gemini 1.5 Flash</li>
                        <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 bg-purple-500 rounded-full"></div> JSON Mode Enforced</li>
                    </ul>
                </div>

             </div>

        </div>
    </div>
  );
};

export default TechStackArchitecture;