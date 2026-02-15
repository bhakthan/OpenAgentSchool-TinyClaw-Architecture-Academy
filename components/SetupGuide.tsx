import React from 'react';
import { Terminal, Code, Server, Cpu, Monitor, FileCode, Layout, Activity } from 'lucide-react';
import { SETUP_DATA } from '../constants';

const SetupGuide: React.FC = () => {
    const providerCompatibility = [
        { provider: 'OpenRouter', mode: 'Direct', note: 'Currently used by Tutor in this app.' },
        { provider: 'Azure OpenAI', mode: 'Via OpenRouter or custom backend adapter', note: 'Enterprise-hosted OpenAI models on Azure.' },
        { provider: 'OpenAI', mode: 'Via OpenRouter or custom backend adapter', note: 'Direct API possible through your own server route.' },
        { provider: 'Anthropic Claude', mode: 'Via OpenRouter or custom backend adapter', note: 'Can be routed through OpenRouter model catalog.' },
        { provider: 'Google Gemini', mode: 'Via OpenRouter or custom backend adapter', note: 'Legacy direct Gemini wiring can be added if needed.' }
    ];

  const getIcon = (name: string) => {
    switch (name) {
      case 'Terminal': return <Terminal className="text-emerald-400" size={24} />;
      case 'Code': return <Code className="text-blue-400" size={24} />;
      case 'Server': return <Server className="text-purple-400" size={24} />;
      case 'Cpu': return <Cpu className="text-red-400" size={24} />;
      case 'Monitor': return <Monitor className="text-slate-400" size={24} />;
      case 'FileCode': return <FileCode className="text-yellow-400" size={24} />;
      case 'Layout': return <Layout className="text-cyan-400" size={24} />;
      case 'Activity': return <Activity className="text-green-400" size={24} />;
      default: return <Terminal className="text-slate-400" size={24} />;
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12">
        <div className="text-center space-y-4">
            <h2 className="text-3xl font-bold text-white">Project Setup & Pre-requisites</h2>
            <p className="text-slate-400">Everything you need to build the TinyClaw ecosystem.</p>
        </div>

        <div className="grid gap-6">
            {SETUP_DATA.map((section, idx) => (
                <div key={idx} className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                    <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-3">
                        {section.title}
                    </h3>
                    <div className="grid md:grid-cols-2 gap-4">
                        {section.items.map((item, i) => (
                            <div key={i} className="flex items-start gap-4 p-4 rounded-lg bg-slate-800/50 border border-slate-800 hover:border-slate-700 transition-colors">
                                <div className="p-2 bg-slate-900 rounded-md border border-slate-800 shrink-0">
                                    {getIcon(item.iconName)}
                                </div>
                                <div>
                                    <h4 className="text-emerald-400 font-bold text-sm mb-1">{item.label}</h4>
                                    <p className="text-slate-400 text-sm leading-relaxed">{item.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ))}

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
                <h3 className="text-xl font-bold text-white mb-6">Provider Compatibility</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm border-collapse">
                        <thead>
                            <tr className="bg-slate-800/70">
                                <th className="text-left px-4 py-3 border border-slate-700 text-slate-200">Provider</th>
                                <th className="text-left px-4 py-3 border border-slate-700 text-slate-200">Integration Mode</th>
                                <th className="text-left px-4 py-3 border border-slate-700 text-slate-200">Notes</th>
                            </tr>
                        </thead>
                        <tbody>
                            {providerCompatibility.map((row) => (
                                <tr key={row.provider} className="hover:bg-slate-800/40 transition-colors">
                                    <td className="px-4 py-3 border border-slate-700 text-emerald-400 font-semibold">{row.provider}</td>
                                    <td className="px-4 py-3 border border-slate-700 text-slate-300">{row.mode}</td>
                                    <td className="px-4 py-3 border border-slate-700 text-slate-400">{row.note}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
  );
};

export default SetupGuide;