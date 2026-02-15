import React from 'react';
import { RefreshCcw, Sparkles, Network, ArrowRight } from 'lucide-react';
import { SYSTEM_CONCEPTS } from '../constants';

const SystemThinkingPrimer: React.FC = () => {
  const getIcon = (name: string) => {
    switch (name) {
        case 'RefreshCcw': return <RefreshCcw className="w-6 h-6 text-emerald-400" />;
        case 'Sparkles': return <Sparkles className="w-6 h-6 text-purple-400" />;
        case 'Network': return <Network className="w-6 h-6 text-blue-400" />;
        default: return <RefreshCcw />;
    }
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-12">
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 p-8 rounded-2xl border border-slate-700">
        <h2 className="text-3xl font-bold text-white mb-4">Thinking in Systems</h2>
        <p className="text-lg text-slate-300 leading-relaxed">
          Building AI orchestration isn't just about prompting models. It's about designing a living system where multiple agents, queues, and data streams interact. 
          To succeed, we move from linear thinking ("A calls B") to holistic thinking ("A influences the environment of B").
        </p>
      </div>

      <div className="grid gap-6">
        {SYSTEM_CONCEPTS.map((concept, idx) => (
          <div key={idx} className="bg-slate-900 border border-slate-800 rounded-xl p-6 hover:border-slate-600 transition-all shadow-lg">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-slate-800 rounded-lg shrink-0 border border-slate-700">
                {getIcon(concept.iconName)}
              </div>
              <div className="space-y-4">
                <div>
                    <h3 className="text-xl font-bold text-white mb-2">{concept.title}</h3>
                    <p className="text-slate-400">{concept.description}</p>
                </div>
                
                <div className="grid md:grid-cols-2 gap-4 mt-4">
                    <div className="bg-slate-950/50 p-4 rounded-lg border border-slate-800/50">
                        <span className="text-xs font-bold text-emerald-500 uppercase tracking-wider mb-2 block">Real World Analogy</span>
                        <p className="text-sm text-slate-300 italic">"{concept.analogy}"</p>
                    </div>
                    <div className="bg-slate-950/50 p-4 rounded-lg border border-slate-800/50">
                        <span className="text-xs font-bold text-blue-500 uppercase tracking-wider mb-2 block">TinyClaw Application</span>
                        <p className="text-sm text-slate-300">{concept.application}</p>
                    </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SystemThinkingPrimer;