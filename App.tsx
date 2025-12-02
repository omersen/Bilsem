
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { SimulationEngine } from './services/simulationService';
import { Visualization } from './components/Visualization';
import { StatsPanel } from './components/StatsPanel';
import { Student, SimulationStage, SimulationConfig } from './types';
import { Play, RotateCcw, Users, Eye, Tablet, UserCheck, FastForward, Activity, Info } from 'lucide-react';

const DEFAULT_CONFIG: SimulationConfig = {
  populationSize: 2000000,
  giftedPrevalence: 0.02, // 2%
  geniusPrevalence: 0.0001, // 0.01%
  
  // Stage 1
  stage1Quota: 0.20,
  stage1Correlation: 0.80, 
  
  // Stage 2
  stage2Power: 0.85, 
  stage2Alpha: 0.15,
  
  // Stage 3
  stage3Power: 0.95,
  stage3Alpha: 0.01
};

// Animation Timing Constants (ms)
const ANIMATION_TIMING = {
    ZOOM_OUT: 200,
    BUFFER: 50, // Slight delay to ensure DOM update before zooming in
};

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

const App: React.FC = () => {
  const [config, setConfig] = useState<SimulationConfig>(DEFAULT_CONFIG);
  const [students, setStudents] = useState<Student[]>([]);
  const [stage, setStage] = useState<SimulationStage>(SimulationStage.UNIVERSE);
  const [isAnimating, setIsAnimating] = useState(false);
  const [autoPlay, setAutoPlay] = useState(false);
  const [liveUpdate, setLiveUpdate] = useState(false);
  const autoPlayRef = useRef<number | null>(null);

  const runSimulation = useCallback((resetStage = true) => {
    // 2M is heavy, push to next tick to not freeze UI
    setTimeout(() => {
        const engine = new SimulationEngine(config);
        const data = engine.runSimulation();
        setStudents(data);
        if (resetStage) {
            setStage(SimulationStage.UNIVERSE);
        }
        setIsAnimating(false);
        setAutoPlay(false);
    }, 10);
  }, [config]);

  // Initial load
  useEffect(() => {
    runSimulation(true);
  }, []); // Only on mount

  // Live Update Effect
  useEffect(() => {
    if (liveUpdate) {
        runSimulation(false);
    }
  }, [config, liveUpdate, runSimulation]);

  const handleNextStage = useCallback(async () => {
    // Guard: End of simulation or already animating
    if (stage >= SimulationStage.INDIVIDUAL_EXAM) {
        setAutoPlay(false);
        return;
    }
    if (isAnimating) return;

    // --- PHASE 1: TRANSITION OUT (Zoom Out) ---
    setIsAnimating(true);
    await delay(ANIMATION_TIMING.ZOOM_OUT);

    // --- PHASE 2: STATE UPDATE (Data Calculation) ---
    setStage(prev => prev + 1);

    // --- PHASE 3: BUFFER (Allow React Render) ---
    await delay(ANIMATION_TIMING.BUFFER);

    // --- PHASE 4: TRANSITION IN (Zoom In) ---
    setIsAnimating(false);

  }, [stage, isAnimating]);

  // Auto-Play Logic
  useEffect(() => {
    if (autoPlay) {
        if (stage < SimulationStage.INDIVIDUAL_EXAM) {
             autoPlayRef.current = window.setTimeout(() => {
                 handleNextStage();
             }, 1000); 
        } else {
            setAutoPlay(false);
        }
    }
    return () => {
        if (autoPlayRef.current) clearTimeout(autoPlayRef.current);
    };
  }, [autoPlay, stage, handleNextStage]);

  const handleReset = () => {
    if (autoPlayRef.current) clearTimeout(autoPlayRef.current);
    setAutoPlay(false);
    setStage(SimulationStage.UNIVERSE);
    runSimulation(true);
  };

  const handleAutoPlay = () => {
      if (stage === SimulationStage.INDIVIDUAL_EXAM) {
          handleReset();
          setTimeout(() => setAutoPlay(true), 100);
      } else {
          setAutoPlay(true);
      }
  };

  const updateConfig = (key: keyof SimulationConfig, value: number) => {
      setConfig(prev => ({...prev, [key]: value}));
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-100 font-sans selection:bg-indigo-500/30">
      
      {/* Top Navbar */}
      <nav className="bg-gray-900/50 backdrop-blur border-b border-gray-800 sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
              <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-indigo-500/20">
                      B
                  </div>
                  <h1 className="text-xl font-bold text-gray-100">
                      BİLSEM <span className="text-gray-500 font-normal">Simülasyonu</span>
                  </h1>
              </div>
              
              {/* Center Controls */}
              <div className="hidden md:flex items-center gap-4">
                 <button 
                    onClick={() => setLiveUpdate(!liveUpdate)}
                    className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold border transition-all
                        ${liveUpdate 
                            ? 'bg-green-900/30 text-green-400 border-green-500/50 shadow-[0_0_10px_rgba(34,197,94,0.3)]' 
                            : 'bg-gray-900 text-gray-500 border-gray-700 hover:border-gray-600'}
                    `}
                 >
                    <Activity size={14} className={liveUpdate ? "animate-pulse" : ""} />
                    {liveUpdate ? 'CANLI GÜNCELLEME AKTİF' : 'Canlı Güncelleme Pasif'}
                 </button>
              </div>

              <div className="text-xs text-gray-500 hidden sm:block">
                  v2.5 • Akademik Tanılama Modeli
              </div>
          </div>
      </nav>

      <div className="max-w-7xl mx-auto p-4 md:p-8">
        
        {/* Controls & Progress Bar */}
        <div className="bg-gray-900 rounded-2xl border border-gray-800 p-4 mb-6 shadow-xl relative overflow-hidden">
            {/* Progress Background */}
            <div className="absolute bottom-0 left-0 h-1 bg-gray-800 w-full">
                <div 
                    className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-green-500 transition-all duration-1000 ease-out"
                    style={{ width: `${(stage / 3) * 100}%` }}
                />
            </div>

            <div className="flex flex-col lg:flex-row justify-between items-center gap-6">
                
                {/* Stage Steps */}
                <div className="flex items-center gap-1 w-full lg:w-auto overflow-x-auto pb-2 lg:pb-0 scrollbar-hide">
                    {[
                        { icon: Users, label: 'Evren', id: 0 },
                        { icon: Eye, label: '1. Gözlem', id: 1 },
                        { icon: Tablet, label: '2. Tablet', id: 2 },
                        { icon: UserCheck, label: '3. Bireysel', id: 3 }
                    ].map((step, idx) => (
                        <div key={step.id} className="flex items-center">
                            <div className={`
                                flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300
                                ${stage === step.id 
                                    ? 'bg-gray-800 text-white shadow-lg ring-1 ring-gray-700' 
                                    : stage > step.id 
                                        ? 'text-green-400 opacity-60' 
                                        : 'text-gray-600'}
                            `}>
                                <step.icon size={16} />
                                <span className="whitespace-nowrap">{step.label}</span>
                            </div>
                            {idx < 3 && <div className="w-6 h-px bg-gray-800 mx-1"></div>}
                        </div>
                    ))}
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 w-full lg:w-auto justify-end">
                    <button 
                        onClick={handleReset}
                        className="flex items-center justify-center gap-2 px-4 py-2.5 bg-gray-800 hover:bg-gray-750 border border-gray-700 hover:border-gray-600 rounded-lg transition-all text-sm font-medium text-gray-300 active:scale-95"
                    >
                        <RotateCcw size={16} /> <span className="hidden sm:inline">Sıfırla</span>
                    </button>
                    
                    {!autoPlay && stage < 3 && (
                        <button 
                            onClick={handleAutoPlay}
                            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-900/30 hover:bg-indigo-900/50 text-indigo-300 border border-indigo-500/30 rounded-lg transition-all text-sm font-medium active:scale-95"
                        >
                            <FastForward size={16} /> <span className="hidden sm:inline">Otomatik Oynat</span>
                        </button>
                    )}

                    <button 
                        onClick={handleNextStage}
                        disabled={stage === SimulationStage.INDIVIDUAL_EXAM || isAnimating || autoPlay}
                        className={`flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg font-bold transition-all shadow-lg active:scale-95 min-w-[160px]
                            ${stage === SimulationStage.INDIVIDUAL_EXAM 
                                ? 'bg-green-600/20 text-green-400 border border-green-600/30 cursor-default' 
                                : 'bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white shadow-indigo-500/25'}`}
                    >
                        {autoPlay ? (
                             <span className="flex items-center gap-2">
                                 <span className="w-2 h-2 bg-white rounded-full animate-ping"></span> Oynatılıyor...
                             </span>
                        ) : (
                            <>
                                {stage === 3 ? <CheckCircleIcon /> : <Play size={18} fill="currentColor" />} 
                                {stage === 0 ? 'Başlat' : stage === 3 ? 'Tamamlandı' : 'Sonraki Aşama'}
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>

        {/* Main Content Area */}
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
            
            {/* Sidebar Configuration */}
            <div className="xl:col-span-1 space-y-4 max-h-[800px] overflow-y-auto pr-1 custom-scrollbar">
                
                {/* 1. Population Config */}
                <div className="bg-gray-900/50 backdrop-blur p-4 rounded-xl border border-gray-800 transition-all hover:border-gray-700">
                    <h3 className="text-gray-200 font-semibold mb-3 flex items-center gap-2 text-sm">
                        <Users size={14} className="text-gray-400" />
                        Evren & Prevalans
                    </h3>
                    <div className="space-y-4">
                        <div className="relative">
                            <label className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Evren Boyutu (N)</label>
                            <input 
                                type="number"
                                min="100"
                                max="2000000"
                                value={config.populationSize}
                                onChange={(e) => updateConfig('populationSize', parseInt(e.target.value))}
                                className="w-full bg-gray-950 border border-gray-800 rounded-lg p-2.5 text-sm text-white focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none transition-all"
                            />
                            <div className="text-[10px] text-gray-600 mt-1">Maks: 2.000.000</div>
                        </div>

                        {/* Gifted Prevalence */}
                        <div>
                            <label className="text-[10px] uppercase font-bold text-yellow-500 block mb-1">Üstün Prevalansı (%)</label>
                            <div className="flex justify-between items-center text-sm mb-2 font-mono bg-gray-950 p-1.5 rounded border border-gray-800">
                                <span>%{ (config.giftedPrevalence * 100).toFixed(1) }</span>
                            </div>
                            <input 
                                type="range" 
                                min="0.5" max="10" step="0.1"
                                value={config.giftedPrevalence * 100}
                                onChange={(e) => updateConfig('giftedPrevalence', parseFloat(e.target.value) / 100)}
                                className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-yellow-500"
                            />
                        </div>

                        {/* Genius Prevalence */}
                        <div>
                            <label className="text-[10px] uppercase font-bold text-green-500 block mb-1">Dahi Prevalansı (%)</label>
                             <div className="flex justify-between items-center text-sm mb-2 font-mono bg-gray-950 p-1.5 rounded border border-gray-800">
                                <span>%{ (config.geniusPrevalence * 100).toFixed(2) }</span>
                            </div>
                            <input 
                                type="range" 
                                min="0.01" max="2" step="0.01"
                                value={config.geniusPrevalence * 100}
                                onChange={(e) => updateConfig('geniusPrevalence', parseFloat(e.target.value) / 100)}
                                className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-green-500"
                            />
                        </div>
                    </div>
                </div>

                {/* 2. Stage 1 Config */}
                <div className="bg-gray-900/50 backdrop-blur p-4 rounded-xl border border-gray-800 border-l-4 border-l-blue-500 transition-all hover:border-gray-700 hover:border-l-blue-400 relative group/card">
                    <div className="flex items-center justify-between mb-3">
                        <h3 className="text-blue-200 font-semibold text-sm">1. Aşama: Gözlem</h3>
                        
                        {/* Info Tooltip */}
                        <div className="relative group/tooltip">
                            <Info size={14} className="text-gray-500 cursor-help hover:text-blue-400 transition-colors" />
                            <div className="absolute right-0 top-6 w-64 p-3 bg-gray-800 border border-gray-700 rounded-lg shadow-2xl z-50 text-xs text-gray-300 opacity-0 group-hover/tooltip:opacity-100 pointer-events-none group-hover/tooltip:pointer-events-auto transition-opacity duration-200">
                                <h4 className="font-bold text-white mb-1">Puan Simülasyonu</h4>
                                <p className="mb-2">Gözlenen IQ (Y), Gerçek IQ (X) ve Korelasyon (r) kullanılarak hesaplanır:</p>
                                <div className="font-mono bg-black/40 p-1.5 rounded text-center mb-2 text-blue-300">
                                    Y = rX + E√(1-r²)
                                </div>
                                <p>
                                    <span className="text-blue-400 font-bold">r (Korelasyon):</span> Öğretmenin veya testin gücü. Yüksek r, hatayı (E) azaltır.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                         <div>
                            <label className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Seçim Kotası</label>
                            <div className="flex justify-between items-center text-sm mb-2 font-mono bg-gray-950 p-1.5 rounded border border-gray-800">
                                <span>%{ (config.stage1Quota * 100).toFixed(0) }</span>
                            </div>
                            <input 
                                type="range" 
                                min="10" max="50"
                                value={config.stage1Quota * 100}
                                onChange={(e) => updateConfig('stage1Quota', parseInt(e.target.value) / 100)}
                                className="w-full h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                            />
                        </div>
                        <div>
                            <label className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Öğretmen Gücü (r)</label>
                            <input 
                                type="number" 
                                step="0.05" min="0" max="1"
                                value={config.stage1Correlation}
                                onChange={(e) => updateConfig('stage1Correlation', parseFloat(e.target.value))}
                                className="w-full bg-gray-950 border border-gray-800 rounded-lg p-2 text-sm text-white focus:border-blue-500 outline-none"
                            />
                        </div>
                    </div>
                </div>

                {/* 3. Stage 2 Config */}
                <div className="bg-gray-900/50 backdrop-blur p-4 rounded-xl border border-gray-800 border-l-4 border-l-purple-500 transition-all hover:border-gray-700 hover:border-l-purple-400">
                    <h3 className="text-purple-200 font-semibold mb-3 text-sm">2. Aşama: Tablet</h3>
                    <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-2">
                            <div>
                                <label className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Güç (Power)</label>
                                <input 
                                    type="number" step="0.05" min="0" max="1"
                                    value={config.stage2Power}
                                    onChange={(e) => updateConfig('stage2Power', parseFloat(e.target.value))}
                                    className="w-full bg-gray-950 border border-gray-800 rounded-lg p-2 text-sm text-white focus:border-purple-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Hata (Alpha)</label>
                                <input 
                                    type="number" step="0.01" min="0" max="1"
                                    value={config.stage2Alpha}
                                    onChange={(e) => updateConfig('stage2Alpha', parseFloat(e.target.value))}
                                    className="w-full bg-gray-950 border border-gray-800 rounded-lg p-2 text-sm text-white focus:border-purple-500 outline-none"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* 4. Stage 3 Config */}
                <div className="bg-gray-900/50 backdrop-blur p-4 rounded-xl border border-gray-800 border-l-4 border-l-green-500 transition-all hover:border-gray-700 hover:border-l-green-400">
                    <h3 className="text-green-200 font-semibold mb-3 text-sm">3. Aşama: Bireysel</h3>
                    <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-2">
                            <div>
                                <label className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Güç (Power)</label>
                                <input 
                                    type="number" step="0.05" min="0" max="1"
                                    value={config.stage3Power}
                                    onChange={(e) => updateConfig('stage3Power', parseFloat(e.target.value))}
                                    className="w-full bg-gray-950 border border-gray-800 rounded-lg p-2 text-sm text-white focus:border-green-500 outline-none"
                                />
                            </div>
                            <div>
                                <label className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Hata (Alpha)</label>
                                <input 
                                    type="number" step="0.001" min="0" max="1"
                                    value={config.stage3Alpha}
                                    onChange={(e) => updateConfig('stage3Alpha', parseFloat(e.target.value))}
                                    className="w-full bg-gray-950 border border-gray-800 rounded-lg p-2 text-sm text-white focus:border-green-500 outline-none"
                                />
                            </div>
                        </div>
                    </div>
                </div>

            </div>

            {/* Viz Area */}
            <div className="xl:col-span-3 flex flex-col gap-6">
                <div className="relative">
                    <Visualization students={students} stage={stage} isAnimating={isAnimating} />
                    
                    {/* Stage Overlay Label */}
                    <div className="absolute top-4 left-4 pointer-events-none">
                         <span className={`
                             px-4 py-1.5 text-xs font-bold rounded-lg shadow-xl uppercase tracking-wider backdrop-blur-md border transition-all duration-500
                             ${stage === 0 ? 'bg-gray-800/80 text-gray-200 border-gray-600' : 
                               stage === 1 ? 'bg-blue-600/90 text-white border-blue-400' : 
                               stage === 2 ? 'bg-purple-600/90 text-white border-purple-400' :
                               'bg-green-600/90 text-white border-green-400'}
                             ${isAnimating ? 'opacity-0 scale-90' : 'opacity-100 scale-100'}
                         `}>
                            {stage === 0 ? 'Evrenin Oluşumu' : 
                             stage === 1 ? '1. Aşama: Öğretmen Gözlemi' : 
                             stage === 2 ? '2. Aşama: Tablet Tarama' :
                             '3. Aşama: Bireysel Tanılama'}
                         </span>
                    </div>
                </div>
                
                {/* Stats Panel conditionally rendered */}
                {stage > SimulationStage.UNIVERSE && (
                   <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                       <StatsPanel students={students} stage={stage} />
                   </div>
                )}
            </div>
        </div>
      </div>
    </div>
  );
};

const CheckCircleIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
        <polyline points="22 4 12 14.01 9 11.01"></polyline>
    </svg>
);

export default App;
