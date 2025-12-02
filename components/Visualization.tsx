import React, { useEffect, useRef, useMemo } from 'react';
import * as d3 from 'd3';
import { Student, StudentType, SimulationStage } from '../types';

interface VisualizationProps {
  students: Student[];
  stage: SimulationStage;
}

export const Visualization: React.FC<VisualizationProps> = ({ students, stage }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Sampling Logic: If population > 3000, only render 3000 random students to prevent crash
  const displayData = useMemo(() => {
    const MAX_NODES = 3000;
    if (students.length <= MAX_NODES) return students;
    // Students are already shuffled by the engine
    return students.slice(0, MAX_NODES);
  }, [students]);

  useEffect(() => {
    if (!displayData || displayData.length === 0 || !svgRef.current || !containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = 600;
    const centerX = width / 2;
    const centerY = height / 2;

    const svg = d3.select(svgRef.current);
    svg.attr('width', width).attr('height', height);

    svg.selectAll('*').remove();

    // Scaling
    const radius = displayData.length > 2000 ? 3.5 : 5;
    const nodeArea = Math.PI * Math.pow(radius, 2);

    // Symbol Generators
    const symbolCircle = d3.symbol().type(d3.symbolCircle).size(nodeArea);
    const symbolSquare = d3.symbol().type(d3.symbolSquare).size(nodeArea);
    const symbolStar = d3.symbol().type(d3.symbolStar).size(nodeArea * 2.5);

    // Layout
    const spacing = radius * 2.5;
    const theta = Math.PI * (3 - Math.sqrt(5));

    const dataWithPos = displayData.map((s, i) => {
      const r = spacing * Math.sqrt(i);
      const a = theta * i;
      return {
        ...s,
        x: centerX + r * Math.cos(a),
        y: centerY + r * Math.sin(a),
      };
    });

    const isSelected = (d: Student) => {
       if (stage === SimulationStage.NOMINATION && d.passedStage1) return true;
       if (stage === SimulationStage.GROUP_TEST && d.passedStage2) return true;
       if (stage === SimulationStage.INDIVIDUAL_EXAM && d.passedStage3) return true;
       return false;
    };

    const getOpacity = (d: Student) => {
      if (stage === SimulationStage.UNIVERSE) return 0.9;
      if (isSelected(d)) return 1;
      return 0.15; 
    };

    const getFillColor = (d: Student) => {
        if (isSelected(d)) {
            return '#22c55e'; // Green-500
        }
        
        switch (d.type) {
            case StudentType.GENIUS: return '#15803d'; // Green-700
            case StudentType.GIFTED: return '#fbbf24'; // Amber-400
            default: return '#ef4444'; // Red-500
        }
    };

    const getPath = (d: Student) => {
        switch (d.type) {
            case StudentType.GENIUS: return symbolStar(d, 0);
            case StudentType.GIFTED: return symbolSquare(d, 0);
            default: return symbolCircle(d, 0);
        }
    };

    const nodes = svg.selectAll<SVGPathElement, Student>('path.node')
      .data(dataWithPos, (d) => d.id);

    nodes.enter()
      .append('path')
      .attr('class', 'node')
      .attr('transform', `translate(${centerX}, ${centerY})`)
      .attr('d', d => getPath(d))
      .attr('fill', (d) => getFillColor(d))
      .attr('opacity', 0)
      .transition()
      .duration(1000)
      .delay((d, i) => i * 0.05)
      .attr('opacity', (d) => getOpacity(d))
      .attr('transform', (d) => `translate(${d.x!}, ${d.y!})`);

    
  }, [displayData, stage]); 

  return (
    <div ref={containerRef} className="w-full bg-gray-900 rounded-xl overflow-hidden shadow-2xl border border-gray-700 relative h-[600px]">
      <svg ref={svgRef} className="block mx-auto"></svg>
      
      {students.length > 3000 && (
        <div className="absolute bottom-4 left-4 bg-gray-950/80 px-3 py-1 rounded text-xs text-gray-400 border border-gray-800">
           ⚠ Performans için {students.length} öğrenciden 3000 tanesi gösteriliyor.
        </div>
      )}

      {/* Legend Overlay */}
      <div className="absolute top-4 right-4 bg-gray-950/90 backdrop-blur p-4 rounded-xl border border-gray-800 text-xs shadow-xl">
        <h4 className="text-gray-400 font-bold mb-3 uppercase tracking-wider text-[10px]">Lejant</h4>
        
        <div className="flex items-center mb-3 group">
          <div className="w-6 h-6 flex items-center justify-center mr-3 bg-gray-900 rounded border border-gray-800">
             <div className="w-3 h-3 rounded-full bg-red-500"></div>
          </div>
          <div>
            <div className="font-bold text-gray-200">Normal</div>
            <div className="text-gray-500 scale-90 origin-left">Yuvarlak &bull; Kırmızı</div>
          </div>
        </div>

        <div className="flex items-center mb-3 group">
           <div className="w-6 h-6 flex items-center justify-center mr-3 bg-gray-900 rounded border border-gray-800">
            <div className="w-3 h-3 bg-yellow-400"></div>
          </div>
          <div>
            <div className="font-bold text-gray-200">Üstün (%2)</div>
            <div className="text-gray-500 scale-90 origin-left">Kare &bull; Sarı</div>
          </div>
        </div>

        <div className="flex items-center mb-4 group">
           <div className="w-6 h-6 flex items-center justify-center mr-3 bg-gray-900 rounded border border-gray-800">
             <svg width="14" height="14" viewBox="0 0 24 24" fill="#22c55e">
                <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
             </svg>
          </div>
          <div>
            <div className="font-bold text-gray-200">Dahi (%0.1)</div>
            <div className="text-gray-500 scale-90 origin-left">Yıldız &bull; Yeşil</div>
          </div>
        </div>

        <div className="pt-3 border-t border-gray-800">
             <div className="flex items-center">
                <div className="w-6 h-6 flex items-center justify-center mr-3 bg-green-500 rounded border border-white">
                </div>
                 <div>
                    <div className="font-bold text-green-400">Seçilenler</div>
                    <div className="text-gray-500 scale-90 origin-left">Tümü Yeşil Olur</div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};