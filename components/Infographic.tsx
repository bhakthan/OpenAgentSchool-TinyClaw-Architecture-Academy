import React from 'react';
import { 
  Users, Clock, Zap, Shield, FolderGit2, 
  GitMerge, Server, MessageSquare, 
  FileJson, ArrowRight, Lock, CheckCircle, XCircle 
} from 'lucide-react';

const Infographic: React.FC = () => {
  return (
    <div className="max-w-6xl mx-auto space-y-12 pb-12">
      
      {/* Header */}
      <div className="text-center space-y-4 bg-gradient-to-b from-slate-900 to-slate-950 p-8 rounded-2xl border border-slate-800">
        <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-blue-500">
          Building a 24/7 Multi-Agent AI System
        </h1>
        <p className="text-xl text-slate-300">TinyClaw Architecture for Visual Learners</p>
        <div className="flex flex-wrap justify-center gap-4 mt-6">
            <span className="px-4 py-2 rounded-full bg-slate-800 border border-slate-700 text-sm font-bold text-slate-400 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-red-500"></span>
                Traditional Bot = Single Brain
            </span>
            <span className="px-4 py-2 rounded-full bg-emerald-900/30 border border-emerald-500/30 text-sm font-bold text-emerald-400 flex items-center gap-2">
                <Users size={16} />
                TinyClaw = Specialist Agents Team
            </span>
        </div>
      </div>

      {/* 1. Message Journey Timeline */}
      <section className="bg-slate-900 border border-slate-800 rounded-xl p-8 overflow-hidden">
        <h3 className="text-2xl font-bold text-white mb-8 flex items-center gap-3">
            <MessageSquare className="text-blue-400" /> Message Journey (Left-to-Right)
        </h3>
        
        <div className="relative flex flex-col md:flex-row justify-between items-start gap-4">
            {/* Connecting Line */}
            <div className="absolute top-12 left-0 w-full h-1 bg-slate-800 hidden md:block z-0"></div>

            {/* Station 1 */}
            <div className="relative z-10 w-full md:w-1/5 bg-slate-800 p-4 rounded-lg border border-slate-700 text-center">
                <div className="w-8 h-8 bg-blue-500 rounded-full text-white font-bold flex items-center justify-center mx-auto mb-3 border-4 border-slate-900">1</div>
                <h4 className="font-bold text-blue-400 mb-1">Arrival</h4>
                <div className="text-xs text-slate-400 bg-slate-900 p-2 rounded mb-2">Discord msg: "Fix bug"</div>
                <p className="text-[10px] text-slate-500">User input from any platform</p>
            </div>

            {/* Station 2 */}
            <div className="relative z-10 w-full md:w-1/5 bg-slate-800 p-4 rounded-lg border border-slate-700 text-center">
                <div className="w-8 h-8 bg-purple-500 rounded-full text-white font-bold flex items-center justify-center mx-auto mb-3 border-4 border-slate-900">2</div>
                <h4 className="font-bold text-purple-400 mb-1">Ingestion</h4>
                <div className="text-xs text-slate-400 bg-slate-900 p-2 rounded mb-2">discord-client.ts</div>
                <p className="text-[10px] text-slate-500">Blindly writes JSON to incoming queue</p>
            </div>

            {/* Station 3 */}
            <div className="relative z-10 w-full md:w-1/5 bg-slate-800 p-4 rounded-lg border border-slate-700 text-center">
                <div className="w-8 h-8 bg-emerald-500 rounded-full text-white font-bold flex items-center justify-center mx-auto mb-3 border-4 border-slate-900">3</div>
                <h4 className="font-bold text-emerald-400 mb-1">Routing</h4>
                <div className="text-xs text-slate-400 bg-slate-900 p-2 rounded mb-2">Queue Processor</div>
                <p className="text-[10px] text-slate-500">Detects @coder, moves to processing/</p>
            </div>

            {/* Station 4 */}
            <div className="relative z-10 w-full md:w-1/5 bg-slate-800 p-4 rounded-lg border border-slate-700 text-center">
                <div className="w-8 h-8 bg-orange-500 rounded-full text-white font-bold flex items-center justify-center mx-auto mb-3 border-4 border-slate-900">4</div>
                <h4 className="font-bold text-orange-400 mb-1">Execution</h4>
                <div className="text-xs text-slate-400 bg-slate-900 p-2 rounded mb-2">Agent @coder</div>
                <p className="text-[10px] text-slate-500">Reads context, debugs code, responds</p>
            </div>

            {/* Station 5 */}
            <div className="relative z-10 w-full md:w-1/5 bg-slate-800 p-4 rounded-lg border border-slate-700 text-center">
                <div className="w-8 h-8 bg-blue-500 rounded-full text-white font-bold flex items-center justify-center mx-auto mb-3 border-4 border-slate-900">5</div>
                <h4 className="font-bold text-blue-400 mb-1">Delivery</h4>
                <div className="text-xs text-slate-400 bg-slate-900 p-2 rounded mb-2">discord-client.ts</div>
                <p className="text-[10px] text-slate-500">Polls outgoing, sends reply to user</p>
            </div>
        </div>
      </section>

      <div className="grid md:grid-cols-2 gap-8">
        
        {/* 2. Agent Isolation */}
        <section className="bg-slate-900 border border-slate-800 rounded-xl p-8">
            <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
                <FolderGit2 className="text-yellow-400" /> Agent Isolation
            </h3>
            
            <div className="grid grid-cols-2 gap-4">
                <div className="bg-red-950/20 border border-red-900/50 p-4 rounded-lg">
                    <div className="flex items-center gap-2 mb-2 text-red-400 font-bold text-sm">
                        <XCircle size={16} /> Wrong Approach
                    </div>
                    <div className="font-mono text-xs text-slate-500">
                        /workspace/<br/>
                        ├── all_agents_here/<br/>
                        ├── project1/<br/>
                        └── confusion/
                    </div>
                    <ul className="mt-4 text-[10px] text-red-300 list-disc list-inside">
                        <li>Agents overwrite files</li>
                        <li>Hard to debug</li>
                        <li>Conversations mix</li>
                    </ul>
                </div>

                <div className="bg-emerald-950/20 border border-emerald-900/50 p-4 rounded-lg">
                    <div className="flex items-center gap-2 mb-2 text-emerald-400 font-bold text-sm">
                        <CheckCircle size={16} /> TinyClaw Approach
                    </div>
                    <div className="font-mono text-xs text-slate-500">
                        /workspace/<br/>
                        ├── coder/<br/>
                        │   └── .config<br/>
                        ├── writer/<br/>
                        │   └── .config<br/>
                        └── reviewer/
                    </div>
                    <ul className="mt-4 text-[10px] text-emerald-300 list-disc list-inside">
                        <li>Separate history</li>
                        <li>Different AI models</li>
                        <li>Parallel processing</li>
                    </ul>
                </div>
            </div>
        </section>

        {/* 3. Parallel Processing */}
        <section className="bg-slate-900 border border-slate-800 rounded-xl p-8">
             <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
                <Zap className="text-orange-400" /> Parallel Performance
            </h3>

            <div className="space-y-6">
                <div>
                    <div className="flex justify-between text-xs text-slate-400 mb-1">
                        <span>Traditional (Sequential)</span>
                        <span>45s Total</span>
                    </div>
                    <div className="flex h-4 rounded-full overflow-hidden bg-slate-800">
                        <div className="w-[45%] bg-blue-500 border-r border-slate-900"></div>
                        <div className="w-[35%] bg-blue-500 border-r border-slate-900"></div>
                        <div className="w-[20%] bg-blue-500"></div>
                    </div>
                </div>

                <div>
                    <div className="flex justify-between text-xs text-slate-400 mb-1">
                        <span>TinyClaw (Parallel)</span>
                        <span className="text-emerald-400 font-bold">20s Total (2.25x Faster)</span>
                    </div>
                    <div className="relative h-20 bg-slate-800 rounded-lg p-2">
                         <div className="absolute top-2 left-2 h-3 w-[45%] bg-emerald-500 rounded text-[10px] text-black px-1">Msg 1 (@coder)</div>
                         <div className="absolute top-8 left-2 h-3 w-[35%] bg-emerald-500 rounded text-[10px] text-black px-1">Msg 2 (@writer)</div>
                         <div className="absolute top-14 left-2 h-3 w-[20%] bg-emerald-500 rounded text-[10px] text-black px-1">Msg 3 (@assistant)</div>
                    </div>
                </div>
            </div>
        </section>
      </div>

      {/* 4. Security Pairing */}
      <section className="bg-slate-900 border border-slate-800 rounded-xl p-8">
        <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
            <Shield className="text-emerald-400" /> Security: 3-Step Pairing System
        </h3>

        <div className="grid md:grid-cols-3 gap-4">
            <div className="bg-slate-800 p-6 rounded-lg text-center border border-slate-700">
                <div className="w-10 h-10 bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-4 text-slate-400 font-bold">1</div>
                <h4 className="text-white font-bold mb-2">Unknown Sender</h4>
                <p className="text-xs text-slate-400">Alice sends message. Pairing check fails. Bot replies with pairing code.</p>
            </div>
            
            <div className="flex items-center justify-center md:hidden">
                <ArrowRight className="text-slate-600" />
            </div>

            <div className="bg-slate-800 p-6 rounded-lg text-center border border-slate-700">
                <div className="w-10 h-10 bg-blue-900 rounded-full flex items-center justify-center mx-auto mb-4 text-blue-400 font-bold">2</div>
                <h4 className="text-white font-bold mb-2">Owner Approves</h4>
                <p className="text-xs text-slate-400">Owner runs command: <code>tinyclaw pair approve CODE</code>. Updates pairing.json.</p>
            </div>

            <div className="flex items-center justify-center md:hidden">
                <ArrowRight className="text-slate-600" />
            </div>

            <div className="bg-slate-800 p-6 rounded-lg text-center border border-slate-700">
                <div className="w-10 h-10 bg-emerald-900 rounded-full flex items-center justify-center mx-auto mb-4 text-emerald-400 font-bold">3</div>
                <h4 className="text-white font-bold mb-2">Access Granted</h4>
                <p className="text-xs text-slate-400">Alice can now send messages. Pairing check passes. Message routed to agent.</p>
            </div>
        </div>
      </section>

    </div>
  );
};

export default Infographic;