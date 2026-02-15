import React, { useState, useMemo } from 'react';
import { BookOpen, Layers, Network, Terminal, FolderTree, FileCode, Info, Map, PlayCircle, XCircle, ArrowRight, ArrowLeftRight, Code, Search, Settings, Activity, Workflow, Box, GraduationCap, Image } from 'lucide-react';
import ArchitectureViz from './components/ArchitectureViz';
import FileExplorer from './components/FileExplorer';
import Tutor from './components/Tutor';
import SystemThinkingPrimer from './components/SystemThinkingPrimer';
import ScenarioViewer from './components/ScenarioViewer';
import CodeViewer from './components/CodeViewer';
import SetupGuide from './components/SetupGuide';
import SequenceDiagram from './components/SequenceDiagram';
import TechStackArchitecture from './components/TechStackArchitecture';
import StudentGuide from './components/StudentGuide';
import Infographic from './components/Infographic';
import MermaidDiagram from './components/MermaidDiagram';
import ArchitecturePoster from './components/ArchitecturePoster';
import { PROJECT_STRUCTURE } from './constants';
import { FileNode } from './types';

const MESSAGE_JOURNEY_GANTT = `gantt
    title TinyClaw Message Journey (Total: ~9-34s)
    dateFormat  s
    axisFormat  %S s

    section Stages
    Arrival (Discord UI)        :a1, 0, 1s
    Ingestion (discord-client)  :a2, after a1, 1s
    Routing (Queue Processor)   :a3, after a2, 1s
    Execution (AI Agent)        :a4, after a3, 20s
    Assembly (Queue Processor)  :a5, after a4, 1s
    Delivery (discord-client)   :a6, after a5, 1s

    section Critical Path
    Fastest Path (Simple Query) :crit, done, 0, 5s
    Slowest Path (Complex Chain):crit, active, 5, 35s

    %% Documentation Note: The 'Execution' stage takes 5-30s depending on complexity.
    %% The Gantt shows an average ~20s for visual clarity.`;

const DATA_FLOW_PATHS_SANKEY = `flowchart LR
        %% Inputs
        U[User Input]
        TMR[System Timer]

        %% Channel Ingestion
        subgraph CH[Channel Ingestion]
            D_IN[Discord incoming/]
            TG_IN[Telegram incoming/]
            WA_IN[WhatsApp incoming/]
            HB_IN[Heartbeat incoming/]
        end

        %% Core Routing
        subgraph CORE[Core Queue Routing]
            QP[Queue Processor]
        end

        %% Agent Execution
        subgraph AG[Agent Execution]
            A_C[Agent @coder]
            A_W[Agent @writer]
            A_R[Agent @reviewer]
            A_A[Agent @assistant]
        end

        %% Delivery
        subgraph OUT[Delivery]
            OQ[outgoing/]
            D_C[discord-client]
            TG_C[telegram-client]
            WA_C[whatsapp-client]
            LOG[System Logs]
            UR[User Receives]
        end

        U -->|message| D_IN
        U -->|message| TG_IN
        U -->|message| WA_IN
        TMR -->|heartbeat| HB_IN

        D_IN -->|JSON| QP
        TG_IN -->|JSON| QP
        WA_IN -->|JSON| QP
        HB_IN -->|JSON| QP

        QP -->|route| A_C
        QP -->|route| A_W
        QP -->|route| A_R
        QP -->|route| A_A

        A_C -->|response| OQ
        A_W -->|response| OQ
        A_R -->|response| OQ
        A_A -->|response| OQ

        OQ -->|deliver| D_C
        OQ -->|deliver| TG_C
        OQ -->|deliver| WA_C
        OQ -->|audit| LOG

        D_C --> UR
        TG_C --> UR
        WA_C --> UR`;

// Helper to find a node by name in the tree
const findNodeByName = (root: FileNode, name: string): FileNode | null => {
  if (root.name === name) return root;
  if (root.children) {
    for (const child of root.children) {
      const found = findNodeByName(child, name);
      if (found) return found;
    }
  }
  return null;
};

// Recursive search filter function
const filterNode = (node: FileNode, term: string): FileNode | null => {
  if (!term) return node;
  const lowerTerm = term.toLowerCase();
  const matchesName = node.name.toLowerCase().includes(lowerTerm);
  
  if (node.type === 'directory') {
    const children = node.children || [];
    const filteredChildren = children
      .map(child => filterNode(child, term))
      .filter((child): child is FileNode => child !== null);
      
    // Return directory if it matches OR if any of its children match
    if (matchesName || filteredChildren.length > 0) {
      return {
        ...node,
        children: filteredChildren
      };
    }
  } else {
      // If it's a file, just check the name
      if (matchesName) return node;
  }
  
  return null;
};

function App() {
    const [activeTab, setActiveTab] = useState<'setup' | 'guide' | 'architecture' | 'tech' | 'sequence' | 'journey' | 'dataflow' | 'code' | 'system' | 'scenarios' | 'infographic' | 'poster'>('setup');
  const [selectedFile, setSelectedFile] = useState<FileNode | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Guided Tour State
  const [isTourActive, setIsTourActive] = useState(false);
  const [tourStep, setTourStep] = useState(0);

  const TOUR_STEPS = [
      { 
          fileName: "queue-processor.ts", 
          title: "The Heartbeat", 
          text: "This is the infinite loop that drives the system. Notice how it sleeps for 1 second? That's our 'Pulse'. It checks the file system for new messages in 'incoming', essentially checking its inbox." 
      },
      { 
          fileName: "discord-client.ts", 
          title: "The Sensory Input", 
          text: "This file is completely 'dumb'. It doesn't know about AI. It just blindly copies messages from Discord to a JSON file in the queue. This 'Decoupling' saves us if the AI crashes." 
      },
      { 
          fileName: "queue", 
          title: "The Brain (Memory)", 
          text: "TinyClaw uses the file system as a database. By using 'renameSync', we get atomic operations for free. If a file is in 'processing', we know an agent is working on it." 
      },
      { 
          fileName: "daemon.sh", 
          title: "The Body", 
          text: "In production, you don't run scripts manually. This daemon ensures the heartbeat and listeners are always alive inside a tmux session." 
      }
  ];

  const startTour = () => {
      setIsTourActive(true);
      setTourStep(0);
      handleTourStep(0);
      setActiveTab('code'); // Switch to code tab when tour starts
  };

  const handleTourStep = (stepIndex: number) => {
      const step = TOUR_STEPS[stepIndex];
      const node = findNodeByName(PROJECT_STRUCTURE, step.fileName);
      if (node) setSelectedFile(node);
  };

  const nextTourStep = () => {
      if (tourStep < TOUR_STEPS.length - 1) {
          const next = tourStep + 1;
          setTourStep(next);
          handleTourStep(next);
      } else {
          setIsTourActive(false);
      }
  };

  const displayedTree = useMemo(() => {
      if (!searchTerm) return PROJECT_STRUCTURE;
      return filterNode(PROJECT_STRUCTURE, searchTerm);
  }, [searchTerm]);

  const tabs = [
    { id: 'setup', label: 'Setup & Stack', icon: Settings },
    { id: 'guide', label: 'Student Guide', icon: GraduationCap },
    { id: 'infographic', label: 'Visual Infographic', icon: Image },
    { id: 'poster', label: 'Architecture Poster', icon: Image },
    { id: 'architecture', label: 'Big Picture', icon: Network },
    { id: 'tech', label: 'Tech Architecture', icon: Box },
    { id: 'sequence', label: 'Sequence Flow', icon: Workflow },
        { id: 'journey', label: 'Message Journey', icon: Activity },
    { id: 'dataflow', label: 'Data Flow Paths', icon: ArrowLeftRight },
    { id: 'system', label: 'System Thinking', icon: Layers },
    { id: 'scenarios', label: 'Real World', icon: Map },
    { id: 'code', label: 'Codebase', icon: FolderTree },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row font-sans text-slate-300">
      
      {/* Sidebar Navigation */}
      <aside className="w-full md:w-64 bg-slate-900 border-r border-slate-800 flex flex-col shrink-0">
        <div className="p-6 border-b border-slate-800">
          <h1 className="text-xl font-bold text-emerald-400 flex items-center gap-2">
            <Terminal className="w-6 h-6" />
            TinyClaw
          </h1>
          <p className="text-xs text-slate-500 mt-2 font-mono">Agent Orchestration OS</p>
        </div>

                <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                    {tabs.map(tab => (
                        <React.Fragment key={tab.id}>
                            {tab.id === 'journey' && (
                                <div className="px-4 pt-2 pb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">Flows</div>
                            )}
                            <button
                                onClick={() => setActiveTab(tab.id as any)}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                                    activeTab === tab.id 
                                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                                        : 'hover:bg-slate-800 text-slate-400'
                                }`}
                            >
                                <tab.icon size={18} />
                                <span className="font-semibold">{tab.label}</span>
                            </button>
                        </React.Fragment>
                    ))}
        </nav>

        <div className="p-4 border-t border-slate-800">
            <div className="bg-slate-800/50 p-3 rounded text-xs text-slate-400">
                <h4 className="font-bold text-slate-300 mb-1 flex items-center gap-1">
                    <BookOpen size={12} /> Learning Goal
                </h4>
                Build a production-ready, distributed AI agent backend using simple file-based queues.
            </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        
        {/* Header */}
        <header className="h-16 border-b border-slate-800 bg-slate-900/50 backdrop-blur flex items-center px-6 justify-between shrink-0">
            <h2 className="text-lg font-semibold text-slate-100 flex items-center gap-2">
                {activeTab === 'setup' && "Getting Started Guide"}
                {activeTab === 'guide' && "Student Handbook"}
                {activeTab === 'infographic' && "Visual Architecture Map"}
                {activeTab === 'poster' && "Architecture Poster"}
                {activeTab === 'architecture' && "High-Level Architecture"}
                {activeTab === 'tech' && "Technical Stack Diagram"}
                {activeTab === 'sequence' && "Technical Sequence Diagram"}
                {activeTab === 'journey' && "Message Journey"}
                {activeTab === 'dataflow' && "Data Flow Paths"}
                {activeTab === 'system' && "System Thinking & Concepts"}
                {activeTab === 'scenarios' && "Domain Applications & Specs"}
                {activeTab === 'code' && "Project Structure Deep Dive"}
            </h2>
            <div className="flex items-center gap-2">
                <span className="px-2 py-1 bg-slate-800 rounded text-xs font-mono text-emerald-400 border border-slate-700">v0.0.9</span>
            </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8 bg-[#020617] relative">
            
            {activeTab === 'setup' && <SetupGuide />}
            {activeTab === 'guide' && <StudentGuide />}
            {activeTab === 'infographic' && <Infographic />}
            {activeTab === 'poster' && <ArchitecturePoster />}
            
            {activeTab === 'architecture' && (
                <div className="max-w-5xl mx-auto space-y-8">
                    <div className="text-center space-y-4 mb-12">
                        <h1 className="text-4xl font-bold text-white tracking-tight">Backend for AI Agents</h1>
                        <p className="text-lg text-slate-400 max-w-2xl mx-auto">
                            TinyClaw handles messaging, routing, persistence, and team collaboration. 
                            It runs 24/7 in <code className="bg-slate-800 px-1 py-0.5 rounded text-emerald-300">tmux</code> using file-based queues.
                        </p>
                    </div>

                    <ArchitectureViz />

                    <div className="grid md:grid-cols-3 gap-6 mt-8">
                        <div className="p-6 bg-slate-900 border border-slate-800 rounded-xl hover:border-emerald-500/50 transition-colors">
                            <h3 className="text-emerald-400 font-bold mb-2 flex items-center gap-2">
                                <Layers size={18} /> Queue System
                            </h3>
                            <p className="text-sm text-slate-400">
                                Files move atomically from <span className="font-mono text-xs bg-slate-800 px-1 rounded">incoming/</span> to 
                                <span className="font-mono text-xs bg-slate-800 px-1 rounded">processing/</span> to 
                                <span className="font-mono text-xs bg-slate-800 px-1 rounded">outgoing/</span>. 
                                No database required. Zero race conditions.
                            </p>
                        </div>
                        <div className="p-6 bg-slate-900 border border-slate-800 rounded-xl hover:border-blue-500/50 transition-colors">
                            <h3 className="text-blue-400 font-bold mb-2 flex items-center gap-2">
                                <Network size={18} /> Multi-Channel
                            </h3>
                            <p className="text-sm text-slate-400">
                                Discord, Telegram, and WhatsApp clients are separate processes. They blindly write JSON to the queue directory and poll for responses. Decoupled architecture.
                            </p>
                        </div>
                        <div className="p-6 bg-slate-900 border border-slate-800 rounded-xl hover:border-purple-500/50 transition-colors">
                            <h3 className="text-purple-400 font-bold mb-2 flex items-center gap-2">
                                <Code size={18} /> Actor Model
                            </h3>
                            <p className="text-sm text-slate-400">
                                Agents are actors. They have isolated state (folders) and communicate only by passing messages. Teams allow agents to message other agents directly.
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {activeTab === 'tech' && <TechStackArchitecture />}

            {activeTab === 'sequence' && (
                <div className="max-w-5xl mx-auto flex flex-col items-center">
                    <SequenceDiagram />
                    <p className="text-slate-500 mt-8 max-w-2xl text-center">
                        This sequence diagram illustrates the lifecycle of a single message. Notice the "Polls Queue" steps; because the system is file-based, it relies on polling rather than push notifications for simplicity and robustness.
                    </p>
                </div>
            )}

            {activeTab === 'journey' && (
                <div className="max-w-6xl mx-auto space-y-6">
                    <div className="text-center space-y-3">
                        <h3 className="text-2xl font-bold text-white">TinyClaw Message Journey</h3>
                        <p className="text-slate-400">End-to-end latency path from Discord arrival to delivery.</p>
                    </div>
                    <MermaidDiagram chart={MESSAGE_JOURNEY_GANTT} />
                </div>
            )}

            {activeTab === 'dataflow' && (
                <div className="max-w-6xl mx-auto space-y-6">
                    <div className="text-center space-y-3">
                        <h3 className="text-2xl font-bold text-white">Data Flow Paths</h3>
                        <p className="text-slate-400">Layered flow map from ingestion to routing, agent execution, and user delivery.</p>
                    </div>
                    <MermaidDiagram chart={DATA_FLOW_PATHS_SANKEY} />
                </div>
            )}

            {activeTab === 'system' && (
                <>
                    <SystemThinkingPrimer />
                    <div className="max-w-4xl mx-auto mt-8 border-t border-slate-800 pt-8">
                         <h3 className="text-xl font-bold text-white mb-4">Ask the System Architect</h3>
                         <Tutor />
                    </div>
                </>
            )}

            {activeTab === 'scenarios' && <ScenarioViewer />}

            {activeTab === 'code' && (
                <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-140px)] relative">
                    
                    {/* Guided Tour Banner / Controls */}
                    {isTourActive && (
                        <div className="absolute top-4 left-4 right-4 z-20 bg-emerald-900/90 backdrop-blur border border-emerald-500/50 p-4 rounded-xl shadow-2xl flex items-center justify-between">
                            <div>
                                <h4 className="text-white font-bold flex items-center gap-2">
                                    <span className="bg-emerald-500 text-black w-6 h-6 rounded-full flex items-center justify-center text-xs font-mono">{tourStep + 1}</span>
                                    {TOUR_STEPS[tourStep].title}
                                </h4>
                                <p className="text-emerald-100 text-sm mt-1 max-w-2xl">{TOUR_STEPS[tourStep].text}</p>
                            </div>
                            <div className="flex gap-2">
                                <button onClick={() => setIsTourActive(false)} className="p-2 hover:bg-black/20 rounded text-emerald-200"><XCircle /></button>
                                <button onClick={nextTourStep} className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-black font-bold rounded flex items-center gap-2">
                                    {tourStep === TOUR_STEPS.length - 1 ? "Finish" : "Next"} <ArrowRight size={16} />
                                </button>
                            </div>
                        </div>
                    )}

                    {/* File Tree */}
                    <div className="w-full lg:w-1/3 bg-slate-900 border border-slate-800 rounded-xl flex flex-col overflow-hidden">
                        <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900 sticky top-0">
                            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider">Project Explorer</h3>
                            {!isTourActive && (
                                <button onClick={startTour} className="text-xs bg-emerald-600 hover:bg-emerald-500 text-white px-2 py-1 rounded flex items-center gap-1 transition-colors">
                                    <PlayCircle size={12} /> Start Tour
                                </button>
                            )}
                        </div>
                        
                        {/* Search Bar */}
                        <div className="px-4 pt-4 pb-2">
                             <div className="relative group">
                                <Search className="absolute left-3 top-2.5 text-slate-500 group-focus-within:text-emerald-400 transition-colors" size={14} />
                                <input 
                                    type="text" 
                                    placeholder="Search files..." 
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 pl-9 pr-4 text-sm text-slate-300 focus:outline-none focus:border-emerald-500/50 transition-all placeholder:text-slate-600"
                                />
                             </div>
                        </div>

                        <div className="flex-1 overflow-y-auto p-4">
                            {displayedTree ? (
                                <FileExplorer 
                                    node={displayedTree} 
                                    onSelect={setSelectedFile} 
                                    selectedFile={selectedFile} 
                                    highlightedFileName={isTourActive ? TOUR_STEPS[tourStep].fileName : null}
                                    defaultOpen={searchTerm.length > 0}
                                />
                            ) : (
                                <div className="text-slate-500 text-sm text-center py-4 italic">No matching files found.</div>
                            )}
                        </div>
                    </div>

                    {/* Code Viewer / Detail */}
                    <div className="w-full lg:w-2/3 bg-slate-900 border border-slate-800 rounded-xl p-6 overflow-y-auto flex flex-col relative">
                        {selectedFile ? (
                            <>
                                <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-800">
                                    <FileCode className="text-emerald-400 w-8 h-8" />
                                    <div>
                                        <h2 className="text-xl font-bold text-white font-mono">{selectedFile.name}</h2>
                                        <p className="text-sm text-slate-400">{selectedFile.description}</p>
                                    </div>
                                </div>
                                {selectedFile.content && (
                                    <CodeViewer content={selectedFile.content} fileName={selectedFile.name} />
                                )}
                                {!selectedFile.content && (
                                    <div className="flex-1 flex flex-col items-center justify-center text-slate-600">
                                        <Info size={48} className="mb-4 opacity-50" />
                                        <p>Select a file to view its architectural significance.</p>
                                    </div>
                                )}
                            </>
                        ) : (
                             <div className="flex-1 flex flex-col items-center justify-center text-slate-500">
                                <FolderTree size={64} className="mb-6 opacity-20" />
                                <h3 className="text-lg font-semibold mb-2">Explore the Source</h3>
                                <p className="text-center max-w-sm mb-6">Click on files in the explorer to understand how TinyClaw implements the queue processor, daemon, and channel clients.</p>
                                <button onClick={startTour} className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-3 rounded-lg font-bold flex items-center gap-2 transition-transform hover:scale-105">
                                    <PlayCircle size={20} /> Start Guided Code Tour
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}

        </div>
      </main>
    </div>
  );
}

export default App;