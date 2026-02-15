import React from 'react';
import tinyClawArchitecturePoster from '../TinyClaw_Architecture.png';

const ArchitecturePoster: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-8">
      <div className="text-center space-y-2">
        <h2 className="text-3xl font-bold text-white">Architecture Poster</h2>
        <p className="text-slate-400">Full visual overview of TinyClaw message lifecycle, data paths, and agent collaboration.</p>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 overflow-auto">
        <img
          src={tinyClawArchitecturePoster}
          alt="TinyClaw multi-agent architecture poster"
          className="w-full h-auto rounded-lg border border-slate-700"
        />
      </div>
    </div>
  );
};

export default ArchitecturePoster;
