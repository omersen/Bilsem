import React, { useState, useEffect, useCallback } from 'react';
import { SimulationEngine } from './services/simulationService';
import { Visualization } from './components/Visualization';
import { StatsPanel } from './components/StatsPanel';
import { Student, SimulationStage, SimulationConfig } from './types';
import { Play, RotateCcw, Users, Eye, CheckCircle, Tablet, UserCheck } from 'lucide-react';

const DEFAULT_CONFIG: SimulationConfig = {
  populationSize: 2000000,
  giftedPrevalence: 0.02, // 2%
  geniusPrevalence: 0.001, // 0.1%
  
  // Stage 1
  stage1Quota: 0.20,
  stage1Correlation: 0.80, // Updated to 0.80 as requested
  
  // Stage 2
  stage2Power: 0.85, // Updated in previous prompt, keeping valid defaults
  stage2Alpha: 0.15,
  
  // Stage 3
  stage3Power: 0.95,
  stage3Alpha: 0.01
};

const App: React.FC = () => {
  const [config, setConfig] = useState<SimulationConfig>(DEFAULT_CONFIG);
  const [students, setStudents] = useState<Student[]>([]);
  const [stage, setStage] = useState<SimulationStage>(SimulationStage.UNIVERSE);
  const [isAnimating, setIsAnimating] = useState(false);

  const runSimulation = useCallback(() => {
    // 2M is heavy, push to next tick
    setTimeout(() => {
        const engine = new SimulationEngine(config);
        const data = engine.runSimulation();
        setStudents(data);
        setStage(SimulationStage.UNIVERSE);
    }, 10);
  }, [config]);

  useEffect(() => {
    runSimulation();
  }, [runSimulation]);

  const handleNextStage = () => {
    if (stage === SimulationStage.INDIVIDUAL_EXAM) return;
    setIsAnimating(true);
    setStage(prev => prev + 1);
    setTimeout(() => setIsAnimating(false), 800);
  };

  const handleReset = () => {
    setStage(SimulationStage.UNIVERSE);
    runSimulation();
  };

  const updateConfig = (key: keyof SimulationConfig, value: number) => {
      setConfig(prev => ({...prev, [key]: value}));
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <header className="mb-8 border-b border-gray-800 pb-6">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-indigo-500 bg-clip-text text-transparent mb-2">
            3 Aşamalı BİLSEM Tanılama Simülasyonu
          </h1>
          <p className="text-gray-400 max-w-3xl">
            Bu simülasyon, öğrenci evreni içerisinden üstün yetenekli (%2) ve dahi (%0.1) öğrencilerin 3 aşamalı (Gözlem, Tablet, Mülakat) seçilme sürecini modeller.
          </p>
        </header>

        {/* Controls Row */}
        <div className="flex flex-col xl:flex-row justify-between items-center mb-6 gap-4">
            <div className="flex flex-wrap items-center gap-2 bg-gray-900 p-2 rounded-lg border border-gray-800 overflow-x-auto">
                <div className={`px-3 py-2 rounded-md flex items-center gap-2 whitespace-nowrap transition-colors ${stage === 0 ? 'bg-blue-600 text-white' : 'text-gray-500'}`}>
                    <Users size={16} /> <span className="text-sm font-medium">Evren</span>
                </div>
                <div className="text-gray-700">→</div>
                 <div className={`px-3 py-2 rounded-md flex items-center gap-2 whitespace-nowrap transition-colors ${stage === 1 ? 'bg-blue-600 text-white' : 'text-gray-500'}`}>
                    <Eye size={16} /> <span className="text-sm font-medium">1. Gözlem</span>
                </div>
                <div className="text-gray-700">→</div>
                 <div className={`px-3 py-2 rounded-md flex items-center gap-2 whitespace-nowrap transition-colors ${stage === 2 ? 'bg-blue-600 text-white' : 'text-gray-500'}`}>
                    <Tablet size={16} /> <span className="text-sm font-medium">2. Grup (Tablet)</span>
                </div>
                 <div className="text-gray-700">→</div>
                 <div className={`px-3 py-2 rounded-md flex items-center gap-2 whitespace-nowrap transition-colors ${stage === 3 ? 'bg-blue-600 text-white' : 'text-gray-500'}`}>
                    <UserCheck size={16} /> <span className="text-sm font-medium">3. Bireysel</span>
                </div>
            </div>

            <div className="flex gap-3">
                <button 
                    onClick={handleReset}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 border border-gray-700 rounded-lg transition-colors text-sm font-medium"
                >
                    <RotateCcw size={16} /> Sıfırla
                </button>
                 <button 
                    onClick={handleNextStage}
                    disabled={stage === SimulationStage.INDIVIDUAL_EXAM || isAnimating}
                    className={`flex items-center gap-2 px-6 py-2 rounded-lg font-bold transition-all shadow-lg
                        ${stage === SimulationStage.INDIVIDUAL_EXAM 
                            ? 'bg-gray-800 text-gray-500 cursor-not-allowed' 
                            : 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-500/20'}`}
                >
                    <Play size={18} fill="currentColor" /> 
                    {stage === 0 ? 'Simülasyonu Başlat' : stage === 3 ? 'Tamamlandı' : 'Sonraki Aşama'}
                </button>
            </div>
        </div>

        {/* Main Content Area */}
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
            
            {/* Sidebar Configuration */}
            <div className="xl:col-span-1 space-y-4 max-h-[1000px] overflow-y-auto pr-1 custom-scrollbar">
                
                {/* 1. Population Config */}
                <div className="bg-gray-900 p-4 rounded-xl border border-gray-800">
                    <h3 className="text-white font-semibold mb-3 flex items-center gap-2 text-sm">
                        <span className="w-1 h-4 bg-gray-500 rounded-full"></span>
                        Evren & Prevalans
                    </h3>
                    <div className="space-y-3">
                        <div>
                            <label className="text-xs text-gray-400 block mb-1">Evren Boyutu (N)</label>
                            <input 
                                type="number"
                                min="100"
                                max="2000000"
                                value={config.populationSize}
                                onChange={(e) => updateConfig('populationSize', parseInt(e.target.value))}
                                className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-sm text-white focus:border-indigo-500 outline-none"
                            />
                        </div>
                    </div>
                </div>

                {/* 2. Stage 1 Config */}
                <div className="bg-gray-900 p-4 rounded-xl border border-gray-800">
                    <h3 className="text-white font-semibold mb-3 flex items-center gap-2 text-sm">
                        <span className="w-1 h-4 bg-blue-500 rounded-full"></span>
                        1. Aşama: Gözlem
                    </h3>
                    <div className="space-y-3">
                         <div>
                            <label className="text-xs text-gray-400 block mb-1">Seçim Kotası (%)</label>
                            <div className="flex justify-between items-center text-sm mb-1">
                                <span>%{(config.stage1Quota * 100).toFixed(0)}</span>
                            </div>
                            <input 
                                type="range" 
                                min="10" max="50"
                                value={config.stage1Quota * 100}
                                onChange={(e) => updateConfig('stage1Quota', parseInt(e.target.value) / 100)}
                                className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                            />
                        </div>
                        <div>
                            <label className="text-xs text-gray-400 block mb-1">Öğretmen Gücü (r)</label>
                            <input 
                                type="number" 
                                step="0.05" min="0" max="1"
                                value={config.stage1Correlation}
                                onChange={(e) => updateConfig('stage1Correlation', parseFloat(e.target.value))}
                                className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-sm text-white focus:border-indigo-500 outline-none"
                            />
                            <div className="text-[10px] text-gray-500 mt-1">Korelasyon katsayısı (varsayılan 0.80)</div>
                        </div>
                    </div>
                </div>

                {/* 3. Stage 2 Config */}
                <div className="bg-gray-900 p-4 rounded-xl border border-gray-800">
                    <h3 className="text-white font-semibold mb-3 flex items-center gap-2 text-sm">
                        <span className="w-1 h-4 bg-purple-500 rounded-full"></span>
                        2. Aşama: Tablet (Grup)
                    </h3>
                    <div className="space-y-3">
                        <div>
                            <label className="text-xs text-gray-400 block mb-1">Test Gücü (Power)</label>
                            <input 
                                type="number" step="0.05" min="0" max="1"
                                value={config.stage2Power}
                                onChange={(e) => updateConfig('stage2Power', parseFloat(e.target.value))}
                                className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-sm text-white focus:border-indigo-500 outline-none"
                            />
                        </div>
                         <div>
                            <label className="text-xs text-gray-400 block mb-1">Hata Payı (Alpha)</label>
                            <input 
                                type="number" step="0.01" min="0" max="1"
                                value={config.stage2Alpha}
                                onChange={(e) => updateConfig('stage2Alpha', parseFloat(e.target.value))}
                                className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-sm text-white focus:border-indigo-500 outline-none"
                            />
                        </div>
                    </div>
                </div>

                {/* 4. Stage 3 Config */}
                <div className="bg-gray-900 p-4 rounded-xl border border-gray-800">
                    <h3 className="text-white font-semibold mb-3 flex items-center gap-2 text-sm">
                        <span className="w-1 h-4 bg-green-500 rounded-full"></span>
                        3. Aşama: Bireysel (WISC-R)
                    </h3>
                    <div className="space-y-3">
                        <div>
                            <label className="text-xs text-gray-400 block mb-1">Test Gücü (Power)</label>
                            <input 
                                type="number" step="0.05" min="0" max="1"
                                value={config.stage3Power}
                                onChange={(e) => updateConfig('stage3Power', parseFloat(e.target.value))}
                                className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-sm text-white focus:border-indigo-500 outline-none"
                            />
                        </div>
                         <div>
                            <label className="text-xs text-gray-400 block mb-1">Hata Payı (Alpha)</label>
                            <input 
                                type="number" step="0.001" min="0" max="1"
                                value={config.stage3Alpha}
                                onChange={(e) => updateConfig('stage3Alpha', parseFloat(e.target.value))}
                                className="w-full bg-gray-800 border border-gray-700 rounded p-2 text-sm text-white focus:border-indigo-500 outline-none"
                            />
                        </div>
                    </div>
                </div>

            </div>

            {/* Viz Area */}
            <div className="xl:col-span-3">
                <div className="relative">
                    <Visualization students={students} stage={stage} />
                    
                    {/* Stage Overlay Label */}
                    <div className="absolute top-4 left-4 pointer-events-none">
                         <span className="px-3 py-1 bg-indigo-600 text-white text-xs font-bold rounded shadow-lg uppercase tracking-wider">
                            {stage === 0 ? 'Aşama 0: Evrenin Oluşumu' : 
                             stage === 1 ? 'Aşama 1: Öğretmen Gözlemi (%20)' : 
                             stage === 2 ? 'Aşama 2: Grup Tarama (Tablet)' :
                             'Aşama 3: Bireysel Değerlendirme (Kesin Tanı)'}
                         </span>
                    </div>
                </div>
                
                {/* Stats Panel conditionally rendered only after simulation starts (Stage > 0) */}
                {stage > SimulationStage.UNIVERSE && (
                   <StatsPanel students={students} stage={stage} />
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

export default App;