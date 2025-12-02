import React, { useMemo } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from 'recharts';
import { Student, StudentType, SimulationStage } from '../types';

interface StatsPanelProps {
  students: Student[];
  stage: SimulationStage;
}

export const StatsPanel: React.FC<StatsPanelProps> = ({ students, stage }) => {
  const stats = useMemo(() => {
    const total = students.length;
    const giftedTotal = students.filter(s => s.type === StudentType.GIFTED).length;
    const geniusTotal = students.filter(s => s.type === StudentType.GENIUS).length;
    
    // Filter active students based on stage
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

    // Calculations for questions
    const top5PercentCount = selectedGifted + selectedGenius;
    const ratioTop5 = selectedTotal > 0 ? (top5PercentCount / selectedTotal) * 100 : 0;
    
    const ratioTop01 = selectedTotal > 0 ? (selectedGenius / selectedTotal) * 100 : 0;

    // False Positives
    const ratioNormal = selectedTotal > 0 ? (selectedNormal / selectedTotal) * 100 : 0;

    return {
      total,
      giftedTotal,
      geniusTotal,
      selectedTotal,
      selectedGifted,
      selectedGenius,
      selectedNormal,
      ratioTop5,
      ratioTop01,
      ratioNormal
    };
  }, [students, stage]);

  const chartData = [
    { name: 'Normal', count: stats.selectedNormal, color: '#ef4444' },
    { name: 'Üstün', count: stats.selectedGifted, color: '#fbbf24' },
    { name: 'Dahi', count: stats.selectedGenius, color: '#22c55e' },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-6">
      {/* Card 1: Current Status */}
      <div className="bg-gray-800 p-6 rounded-xl border border-gray-700">
        <h3 className="text-gray-400 text-sm font-semibold uppercase tracking-wider mb-2">Mevcut Durum</h3>
        <div className="flex items-baseline space-x-2">
          <span className="text-4xl font-bold text-white">{stats.selectedTotal}</span>
          <span className="text-gray-500">Öğrenci Seçildi</span>
        </div>
        <div className="mt-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-red-400">Normal (Hata)</span>
            <span className="font-mono">{stats.selectedNormal}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-yellow-400">Üstün</span>
            <span className="font-mono">{stats.selectedGifted}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-green-400">Dahi</span>
            <span className="font-mono">{stats.selectedGenius}</span>
          </div>
        </div>
      </div>

      {/* Card 2: Key Metrics (The User's Questions) */}
      <div className="bg-gray-800 p-6 rounded-xl border border-gray-700 flex flex-col justify-center gap-6">
        <div>
            <h3 className="text-gray-400 text-xs uppercase mb-1">Soru 1: Liste Kalitesi</h3>
            <p className="text-sm text-gray-300 mb-2">Seçilenlerin ne kadarı gerçek üstün zekalı?</p>
            <div className="text-2xl font-bold text-yellow-400">
              %{stats.ratioTop5.toFixed(1)}
            </div>
            <div className="w-full bg-gray-700 h-2 rounded-full mt-2">
                <div className="bg-yellow-400 h-2 rounded-full" style={{ width: `${stats.ratioTop5}%`}}></div>
            </div>
        </div>
        
        <div>
            <h3 className="text-gray-400 text-xs uppercase mb-1">Soru 2: Dahi Yoğunluğu</h3>
            <p className="text-sm text-gray-300 mb-2">Seçilenlerin ne kadarı dahi?</p>
            <div className="text-2xl font-bold text-green-400">
              %{stats.ratioTop01.toFixed(1)}
            </div>
             <div className="w-full bg-gray-700 h-2 rounded-full mt-2">
                <div className="bg-green-400 h-2 rounded-full" style={{ width: `${stats.ratioTop01}%`}}></div>
            </div>
        </div>

        {/* Normal / Error Rate Section */}
        <div className="pt-4 border-t border-gray-700">
             <h3 className="text-gray-400 text-xs uppercase mb-1">Hata Oranı (Normal)</h3>
             <p className="text-sm text-gray-300 mb-2">Seçilenlerin ne kadarı normal?</p>
             <div className="text-2xl font-bold text-red-400">
               %{stats.ratioNormal.toFixed(1)}
             </div>
             <div className="w-full bg-gray-700 h-2 rounded-full mt-2">
                <div className="bg-red-400 h-2 rounded-full" style={{ width: `${stats.ratioNormal}%`}}></div>
            </div>
        </div>
      </div>

      {/* Card 3: Distribution Chart */}
      <div className="bg-gray-800 p-4 rounded-xl border border-gray-700 h-auto min-h-[250px] flex flex-col">
        <h3 className="text-gray-400 text-sm font-semibold mb-4">Seçim Dağılımı</h3>
        <div className="flex-grow">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis hide />
              <Tooltip 
                cursor={{fill: 'transparent'}}
                contentStyle={{ backgroundColor: '#1f2937', borderColor: '#374151', color: '#fff' }}
              />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};