import React, { useState } from 'react';
import { 
  Filter, Book, Database, Mail, Radio, Eye, PenTool, ShieldCheck, ArrowLeft, FileText, Code, 
  Link, PieChart, TrendingUp, Send, Search, BookOpen, AlertTriangle, Activity, Calendar, MessageSquare, Bell, Wifi, Zap, Video, ToggleRight 
} from 'lucide-react';
import { SCENARIOS } from '../constants';
import CodeViewer from './CodeViewer';
import { Scenario } from '../types';

const ScenarioViewer: React.FC = () => {
  const [activeScenario, setActiveScenario] = useState<Scenario | null>(null);
  const [docTab, setDocTab] = useState<'prd' | 'trd'>('prd');

  const getIcon = (name: string) => {
    const props = { className: "w-5 h-5" };
    switch (name) {
        case 'Filter': return <Filter {...props} className="w-5 h-5 text-yellow-400" />;
        case 'Book': return <Book {...props} className="w-5 h-5 text-blue-400" />;
        case 'Database': return <Database {...props} className="w-5 h-5 text-purple-400" />;
        case 'Mail': return <Mail {...props} className="w-5 h-5 text-emerald-400" />;
        case 'Radio': return <Radio {...props} className="w-5 h-5 text-red-400" />;
        case 'Eye': return <Eye {...props} className="w-5 h-5 text-indigo-400" />;
        case 'PenTool': return <PenTool {...props} className="w-5 h-5 text-pink-400" />;
        case 'ShieldCheck': return <ShieldCheck {...props} className="w-5 h-5 text-emerald-400" />;
        
        // Healthcare
        case 'MessageSquare': return <MessageSquare {...props} className="w-5 h-5 text-blue-400" />;
        case 'Activity': return <Activity {...props} className="w-5 h-5 text-red-400" />;
        case 'Calendar': return <Calendar {...props} className="w-5 h-5 text-orange-400" />;
        case 'Bell': return <Bell {...props} className="w-5 h-5 text-yellow-400" />;

        // Smart Home
        case 'Wifi': return <Wifi {...props} className="w-5 h-5 text-cyan-400" />;
        case 'Zap': return <Zap {...props} className="w-5 h-5 text-yellow-400" />;
        case 'Video': return <Video {...props} className="w-5 h-5 text-indigo-400" />;
        case 'ToggleRight': return <ToggleRight {...props} className="w-5 h-5 text-emerald-400" />;

        // Finance
        case 'Link': return <Link {...props} className="w-5 h-5 text-blue-400" />;
        case 'PieChart': return <PieChart {...props} className="w-5 h-5 text-purple-400" />;
        case 'TrendingUp': return <TrendingUp {...props} className="w-5 h-5 text-green-400" />;
        case 'Send': return <Send {...props} className="w-5 h-5 text-cyan-400" />;

        // Research
        case 'Search': return <Search {...props} className="w-5 h-5 text-slate-300" />;
        case 'BookOpen': return <BookOpen {...props} className="w-5 h-5 text-amber-400" />;
        case 'FileText': return <FileText {...props} className="w-5 h-5 text-slate-400" />;

        // DevOps
        case 'AlertTriangle': return <AlertTriangle {...props} className="w-5 h-5 text-red-500" />;
        
        default: return <Database {...props} />;
    }
  };

  // Detailed View
  if (activeScenario) {
      return (
        <div className="h-full flex flex-col">
            <div className="flex items-center gap-4 mb-6">
                <button onClick={() => setActiveScenario(null)} className="p-2 hover:bg-slate-800 rounded-full text-slate-400 transition-colors">
                    <ArrowLeft size={24} />
                </button>
                <div>
                    <h2 className="text-2xl font-bold text-white">{activeScenario.title}</h2>
                    <p className="text-sm text-slate-400">{activeScenario.domain}</p>
                </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col flex-1">
                <div className="flex border-b border-slate-800 bg-slate-950">
                    <button 
                        onClick={() => setDocTab('prd')}
                        className={`flex items-center gap-2 px-6 py-3 text-sm font-bold border-r border-slate-800 transition-colors ${docTab === 'prd' ? 'bg-slate-800 text-emerald-400' : 'text-slate-500 hover:text-slate-300'}`}
                    >
                        <FileText size={16} /> Product Requirements (PRD)
                    </button>
                    <button 
                        onClick={() => setDocTab('trd')}
                        className={`flex items-center gap-2 px-6 py-3 text-sm font-bold border-r border-slate-800 transition-colors ${docTab === 'trd' ? 'bg-slate-800 text-blue-400' : 'text-slate-500 hover:text-slate-300'}`}
                    >
                        <Code size={16} /> Technical Reference (TRD)
                    </button>
                </div>
                <div className="flex-1 p-0 overflow-hidden relative">
                     <CodeViewer 
                        content={docTab === 'prd' ? activeScenario.prd : activeScenario.trd} 
                        fileName={`specs.${docTab === 'prd' ? 'md' : 'md'}`} 
                    />
                </div>
            </div>
        </div>
      );
  }

  // List View
  return (
    <div className="space-y-12 max-w-5xl mx-auto">
        <div className="text-center space-y-4">
            <h2 className="text-3xl font-bold text-white">Real-World Scenarios</h2>
            <p className="text-slate-400">Select a scenario to view its Product & Technical requirements.</p>
        </div>

      <div className="grid md:grid-cols-2 gap-8 pb-12">
        {SCENARIOS.map((scenario) => (
          <div 
            key={scenario.id} 
            onClick={() => setActiveScenario(scenario)}
            className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden flex flex-col cursor-pointer hover:border-emerald-500/50 hover:shadow-xl transition-all group"
          >
            <div className="p-6 border-b border-slate-800 bg-slate-800/30 group-hover:bg-slate-800/50 transition-colors">
                <div className="flex justify-between items-start mb-2">
                     <h3 className="text-xl font-bold text-white group-hover:text-emerald-400 transition-colors">{scenario.title}</h3>
                     <span className="px-2 py-1 rounded bg-slate-800 text-xs text-slate-400 border border-slate-700">{scenario.domain}</span>
                </div>
                <p className="text-sm text-slate-400">{scenario.description}</p>
            </div>
            
            <div className="p-6 flex-1 bg-slate-900/50">
                <div className="space-y-0">
                    {scenario.steps.map((step, idx) => (
                        <div key={idx} className="relative pl-8 pb-8 last:pb-0">
                            {/* Connector Line */}
                            {idx !== scenario.steps.length - 1 && (
                                <div className="absolute left-[15px] top-8 bottom-0 w-0.5 bg-slate-800"></div>
                            )}
                            
                            {/* Node */}
                            <div className="absolute left-0 top-0 w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center z-10">
                                {getIcon(step.iconName)}
                            </div>

                            <div className="bg-black/20 p-3 rounded-lg border border-slate-800/50">
                                <h4 className="text-sm font-bold text-slate-200 mb-1">{step.role}</h4>
                                <p className="text-xs text-slate-500 leading-relaxed">{step.action}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            <div className="p-3 bg-slate-950 text-center text-xs text-emerald-500 font-bold uppercase tracking-wider border-t border-slate-800 opacity-0 group-hover:opacity-100 transition-opacity">
                Click to View Specs
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ScenarioViewer;