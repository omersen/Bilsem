
import React, { useMemo } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { Student, StudentType, SimulationStage } from '../types';

interface StatsPanelProps {
  students: Student[];
  stage: SimulationStage;
}

export const StatsPanel: React.FC<StatsPanelProps> = ({ students, stage }) => {
  const stats = useMemo(() => {
    // Ground Truth totals in the entire universe
    const giftedTotal = students.filter(s => s.type !== StudentType.NORMAL).length; // Gifted + Genius
    const normalTotal = students.filter(s => s.type === StudentType.NORMAL).length;

    // Filter active (selected) students based on stage
    let active = students;
    if (stage === SimulationStage.NOMINATION) {
      active = students.filter(s => s.passedStage1);
    } else if (stage === SimulationStage.GROUP_TEST) {
      active = students.filter(s => s.passedStage2);
    } else if (stage === SimulationStage.INDIVIDUAL_EXAM) {
      active = students.filter(s => s.passedStage3);
    }

    const selectedTotal = active.length;
    const selectedGifted = active.filter(s => s.type === StudentType.GIFTED).length;
    const selectedGenius = active.filter(s => s.type === StudentType.GENIUS).length;
    const selectedNormal = active.filter(s => s.type === StudentType.NORMAL).length;
    
    // Confusion Matrix Values
    const truePositives = selectedGifted + selectedGenius; // Selected & actually gifted/genius
    const falsePositives = selectedNormal; // Selected but normal
    const falseNegatives = giftedTotal - truePositives; // Not selected but gifted/genius
    const trueNegatives = normalTotal - falsePositives; // Not selected & actually normal
    
    // Calculations for questions
    const ratioTop5 = selectedTotal > 0 ? (truePositives / selectedTotal) * 100 : 0;
    const ratioTop01 = selectedTotal > 0 ? (selectedGenius / selectedTotal) * 100 : 0;
    const ratioNormal = selectedTotal > 0 ? (selectedNormal / selectedTotal) * 100 : 0;

    // Missed Opportunities
    const unselectedGifted = students.filter(s => s.type === StudentType.GIFTED).length - selectedGifted;
    const unselectedGenius = students.filter(s => s.type === StudentType.GENIUS).length - selectedGenius;
    const unselectedGiftedRatio = (unselectedGifted / students.filter(s => s.type === StudentType.GIFTED).length) * 100 || 0;
    const unselectedGeniusRatio = (unselectedGenius / students.filter(s => s.type === StudentType.GENIUS).length) * 100 || 0;

    return {
      selectedTotal,
      selectedGifted,
      selectedGenius,
      selectedNormal,
      ratioTop5,
      ratioTop01,
      ratioNormal,
      truePositives,
      falsePositives,
      falseNegatives,
      trueNegatives,
      unselectedGifted,
      unselectedGenius,
      unselectedGiftedRatio,
      unselectedGeniusRatio,
      giftedTotal
    };
  }, [students, stage]);

  // Calculate Multi-Stage History for the Table
  const stageHistory = useMemo(() => {
    const historyData = [];
    const stages = [
        { id: 1, name: '1. Gözlem', key: 'passedStage1' as keyof Student },
        { id: 2, name: '2. Tablet', key: 'passedStage2' as keyof Student },
        { id: 3, name: '3. Bireysel', key: 'passedStage3' as keyof Student }
    ];

    const giftedTotal = students.filter(s => s.type !== StudentType.NORMAL).length;

    for (const s of stages) {
        // Only show stages that have happened or are current
        if (stage < s.id) continue;

        const passed = students.filter(student => student[s.key]);
        
        const tp = passed.filter(student => student.type !== StudentType.NORMAL).length;
        const fp = passed.filter(student => student.type === StudentType.NORMAL).length;
        const fn = giftedTotal - tp;
        const totalSelected = passed.length;
        
        const precision = totalSelected > 0 ? (tp / totalSelected) * 100 : 0;
        const recall = giftedTotal > 0 ? (tp / giftedTotal) * 100 : 0;

        historyData.push({
            name: s.name,
            total: totalSelected,
            tp,
            fp,
            fn,
            precision,
            recall
        });
    }
    return historyData;
  }, [students, stage]);

  // Data for Bar Chart
  const chartData = [
    { name: 'Normal', count: stats.selectedNormal, color: '#ef4444' },
    { name: 'Üstün', count: stats.selectedGifted, color: '#f59e0b' },
    { name: 'Dahi', count: stats.selectedGenius, color: '#22c55e' },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6 pb-12">
      
      {/* ROW 1: METRICS & MATRIX */}
      
      {/* LEFT COLUMN: MAIN METRICS (Questions) - Span 4 */}
      <div className="lg:col-span-4 space-y-4">
          <div className="bg-gray-800/50 p-5 rounded-xl border border-gray-700 backdrop-blur-sm shadow-lg">
            <h3 className="text-gray-400 text-xs font-bold uppercase mb-2 tracking-wide">Soru 1: Liste Kalitesi (Precision)</h3>
            <p className="text-sm text-gray-300 mb-3">Seçilenlerin ne kadarı gerçekten hedef kitle?</p>
            <div className="flex items-center gap-3">
                 <div className="text-3xl font-black text-yellow-400">%{stats.ratioTop5.toFixed(1)}</div>
                 <div className="flex-1">
                    <div className="h-2 w-full bg-gray-700 rounded-full overflow-hidden">
                        <div className="h-full bg-yellow-400 transition-all duration-700" style={{ width: `${stats.ratioTop5}%` }}></div>
                    </div>
                 </div>
            </div>
            <div className="mt-2 text-xs text-gray-500 text-right">Hedef: %90+</div>
          </div>

          <div className="bg-gray-800/50 p-5 rounded-xl border border-gray-700 backdrop-blur-sm shadow-lg">
            <h3 className="text-gray-400 text-xs font-bold uppercase mb-2 tracking-wide">Soru 2: Dahi Yoğunluğu</h3>
            <p className="text-sm text-gray-300 mb-3">Seçilenlerin ne kadarı "Dahi" (%0.01)?</p>
             <div className="flex items-center gap-3">
                 <div className="text-3xl font-black text-green-400">%{stats.ratioTop01.toFixed(2)}</div>
                 <div className="flex-1">
                    <div className="h-2 w-full bg-gray-700 rounded-full overflow-hidden">
                        <div className="h-full bg-green-400 transition-all duration-700" style={{ width: `${stats.ratioTop01}%` }}></div>
                    </div>
                 </div>
            </div>
            <div className="mt-2 text-xs text-gray-500 text-right">Nadir bulunduğu için düşük olması normaldir.</div>
          </div>
      </div>

      {/* CENTER COLUMN: CONFUSION MATRIX - Span 4 */}
      <div className="lg:col-span-4 bg-gray-800/50 p-5 rounded-xl border border-gray-700 backdrop-blur-sm shadow-lg flex flex-col">
          <h3 className="text-gray-400 text-xs font-bold uppercase mb-4 tracking-wide text-center">Karar Matrisi (Anlık Aşama)</h3>
          
          <div className="flex flex-col h-full text-xs">
              {/* Header Row (Actual Labels) */}
              <div className="flex mb-2">
                  <div className="w-16"></div> {/* Empty corner */}
                  <div className="flex-1 text-center font-bold text-gray-400 uppercase tracking-tight">Gerçek: Üstün</div>
                  <div className="flex-1 text-center font-bold text-gray-400 uppercase tracking-tight">Gerçek: Normal</div>
              </div>

              <div className="flex-1 grid grid-rows-2 gap-2">
                  {/* Row 1: System Selected (Positive) */}
                  <div className="flex items-center">
                      <div className="w-16 text-right pr-2 font-bold text-gray-400 uppercase leading-3">Sistem Seçti</div>
                      <div className="flex-1 grid grid-cols-2 gap-2 h-full">
                          {/* TP */}
                          <div className="bg-green-900/30 border border-green-700/50 rounded-lg p-2 flex flex-col items-center justify-center relative overflow-hidden group">
                              <div className="absolute inset-0 bg-green-500/5 group-hover:bg-green-500/10 transition-colors"></div>
                              <span className="text-green-400 font-black text-xl relative z-10">{stats.truePositives.toLocaleString()}</span>
                              <span className="text-[10px] text-green-200/60 uppercase font-bold relative z-10">Doğru (TP)</span>
                          </div>
                          {/* FP */}
                          <div className="bg-red-900/30 border border-red-700/50 rounded-lg p-2 flex flex-col items-center justify-center relative overflow-hidden group">
                              <div className="absolute inset-0 bg-red-500/5 group-hover:bg-red-500/10 transition-colors"></div>
                              <span className="text-red-400 font-black text-xl relative z-10">{stats.falsePositives.toLocaleString()}</span>
                              <span className="text-[10px] text-red-200/60 uppercase font-bold relative z-10">Hata (FP)</span>
                          </div>
                      </div>
                  </div>

                  {/* Row 2: System Rejected (Negative) */}
                  <div className="flex items-center">
                      <div className="w-16 text-right pr-2 font-bold text-gray-400 uppercase leading-3">Sistem Eledi</div>
                      <div className="flex-1 grid grid-cols-2 gap-2 h-full">
                          {/* FN */}
                          <div className="bg-orange-900/30 border border-orange-700/50 rounded-lg p-2 flex flex-col items-center justify-center relative overflow-hidden group">
                               <div className="absolute inset-0 bg-orange-500/5 group-hover:bg-orange-500/10 transition-colors"></div>
                              <span className="text-orange-400 font-black text-xl relative z-10">{stats.falseNegatives.toLocaleString()}</span>
                              <span className="text-[10px] text-orange-200/60 uppercase font-bold relative z-10">Kayıp (FN)</span>
                          </div>
                          {/* TN */}
                          <div className="bg-gray-700/30 border border-gray-600/50 rounded-lg p-2 flex flex-col items-center justify-center opacity-70">
                              <span className="text-gray-300 font-black text-xl">{stats.trueNegatives.toLocaleString()}</span>
                              <span className="text-[10px] text-gray-400/60 uppercase font-bold">Doğru (TN)</span>
                          </div>
                      </div>
                  </div>
              </div>
          </div>
      </div>

      {/* RIGHT COLUMN: DISTRIBUTION - Span 4 */}
      <div className="lg:col-span-4 bg-gray-800/50 p-5 rounded-xl border border-gray-700 backdrop-blur-sm shadow-lg flex flex-col">
        <h3 className="text-gray-400 text-xs font-bold uppercase mb-4 tracking-wide">Seçilen Dağılımı</h3>
        
        <div className="flex-grow min-h-[150px]">
           <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} layout="vertical" margin={{ top: 0, right: 30, left: 10, bottom: 0 }}>
              <XAxis type="number" hide />
              <YAxis dataKey="name" type="category" stroke="#9ca3af" fontSize={11} width={50} axisLine={false} tickLine={false} />
              <Tooltip 
                cursor={{fill: 'transparent'}}
                contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', color: '#fff', borderRadius: '8px', fontSize: '12px' }}
              />
              <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={20}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* System Losses Alert */}
        {stage === SimulationStage.INDIVIDUAL_EXAM && (
          <div className="mt-4 p-3 bg-red-900/10 border border-red-900/30 rounded-lg animate-in fade-in slide-in-from-bottom-2 duration-700">
             <div className="flex items-center gap-2 mb-2">
                 <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></div>
                 <h4 className="text-red-300 text-xs font-bold uppercase">Sistem Kayıpları (FN)</h4>
             </div>
             <div className="grid grid-cols-2 gap-2 text-xs">
                 <div>
                     <div className="text-gray-400">Kaçırılan Dahi</div>
                     <div className="text-white font-mono">{stats.unselectedGenius.toLocaleString()} (%{stats.unselectedGeniusRatio.toFixed(0)})</div>
                 </div>
                 <div>
                     <div className="text-gray-400">Kaçırılan Üstün</div>
                     <div className="text-white font-mono">{stats.unselectedGifted.toLocaleString()} (%{stats.unselectedGiftedRatio.toFixed(0)})</div>
                 </div>
             </div>
          </div>
        )}
      </div>

      {/* ROW 2: DETAILED HISTORY TABLE (FULL WIDTH) */}
      <div className="lg:col-span-12 bg-gray-800/50 rounded-xl border border-gray-700 backdrop-blur-sm shadow-lg overflow-hidden">
        <div className="p-4 border-b border-gray-700/50 flex justify-between items-center">
            <h3 className="text-gray-300 text-sm font-bold uppercase tracking-wide">Süreç Boyunca Karar Matrisi Özeti</h3>
            <span className="text-xs text-gray-500 italic">Değerler kümülatif değil, aşamaya özgüdür.</span>
        </div>
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-400">
                <thead className="bg-gray-900/50 text-xs uppercase text-gray-500 font-bold">
                    <tr>
                        <th className="px-6 py-3">Aşama</th>
                        <th className="px-6 py-3 text-right">Seçilen Toplam</th>
                        <th className="px-6 py-3 text-right text-green-500">TP (Doğru)</th>
                        <th className="px-6 py-3 text-right text-red-500">FP (Hata)</th>
                        <th className="px-6 py-3 text-right text-orange-500">FN (Kayıp)</th>
                        <th className="px-6 py-3 text-right text-blue-400">Başarı (Precision)</th>
                        <th className="px-6 py-3 text-right text-purple-400">Yakalama (Recall)</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                    {stageHistory.map((row) => (
                        <tr key={row.name} className="hover:bg-gray-800/30 transition-colors">
                            <td className="px-6 py-4 font-medium text-white">{row.name}</td>
                            <td className="px-6 py-4 text-right font-mono">{row.total.toLocaleString()}</td>
                            <td className="px-6 py-4 text-right font-mono text-green-400 font-bold bg-green-900/10">{row.tp.toLocaleString()}</td>
                            <td className="px-6 py-4 text-right font-mono text-red-400 bg-red-900/10">{row.fp.toLocaleString()}</td>
                            <td className="px-6 py-4 text-right font-mono text-orange-400">{row.fn.toLocaleString()}</td>
                            <td className="px-6 py-4 text-right font-bold text-gray-200">%{row.precision.toFixed(1)}</td>
                            <td className="px-6 py-4 text-right text-gray-400">%{row.recall.toFixed(1)}</td>
                        </tr>
                    ))}
                    {stageHistory.length === 0 && (
                        <tr>
                            <td colSpan={7} className="px-6 py-8 text-center text-gray-600 italic">
                                Simülasyon başlatılmadı. Veri bekleniyor...
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
      </div>

    </div>
  );
};
