
import React, { useEffect, useRef, useMemo, useState } from 'react';
import * as d3 from 'd3';
import { Student, StudentType, SimulationStage } from '../types';

interface VisualizationProps {
  students: Student[];
  stage: SimulationStage;
  isAnimating?: boolean;
}

// Layout Modes for the Universe Animation
enum LayoutMode {
    PHYLLOTAXIS = 'PHYLLOTAXIS',
    GLOBE = 'GLOBE',
    TURKEY = 'TURKEY'
}

export const Visualization: React.FC<VisualizationProps> = ({ students, stage, isAnimating = false }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredStudent, setHoveredStudent] = useState<{ x: number, y: number, data: Student } | null>(null);
  const [layoutMode, setLayoutMode] = useState<LayoutMode>(LayoutMode.PHYLLOTAXIS);

  // Stats for Legend
  const legendStats = useMemo(() => {
    const total = students.length || 1;
    const gifted = students.filter(s => s.type === StudentType.GIFTED).length;
    const genius = students.filter(s => s.type === StudentType.GENIUS).length;
    
    return {
        giftedPercent: (gifted / total * 100).toFixed(1),
        geniusPercent: (genius / total * 100).toFixed(2)
    }
  }, [students]);

  // Dynamic Layout Animation Loop for Universe Stage
  useEffect(() => {
    if (stage !== SimulationStage.UNIVERSE) {
        setLayoutMode(LayoutMode.PHYLLOTAXIS); // Reset to standard for data views
        return;
    }

    const interval = setInterval(() => {
        setLayoutMode(prev => {
            if (prev === LayoutMode.PHYLLOTAXIS) return LayoutMode.GLOBE;
            if (prev === LayoutMode.GLOBE) return LayoutMode.TURKEY;
            return LayoutMode.PHYLLOTAXIS;
        });
    }, 4000);

    return () => clearInterval(interval);
  }, [stage]);

  // Sampling Logic
  const displayData = useMemo(() => {
    const MAX_NODES = 2500;
    
    // If universe is small, show everyone
    if (students.length <= MAX_NODES) return students;
    
    const genius = students.filter(s => s.type === StudentType.GENIUS);
    const gifted = students.filter(s => s.type === StudentType.GIFTED);
    const normal = students.filter(s => s.type === StudentType.NORMAL);
    
    const totalPop = students.length;

    // Strict Proportional Representation
    const countGenius = Math.ceil((genius.length / totalPop) * MAX_NODES);
    const countGifted = Math.ceil((gifted.length / totalPop) * MAX_NODES);
    
    // Fill remainder with Normal
    const countNormal = MAX_NODES - countGenius - countGifted;

    const sampledGenius = genius.slice(0, countGenius);
    const sampledGifted = gifted.slice(0, countGifted);
    const sampledNormal = normal.slice(0, countNormal);
    
    return [...sampledGenius, ...sampledGifted, ...sampledNormal].sort((a, b) => a.id - b.id);
  }, [students]);

  // Main Data Update Effect
  useEffect(() => {
    if (!displayData || displayData.length === 0 || !svgRef.current || !containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = 600;
    const centerX = width / 2;
    const centerY = height / 2;

    const svg = d3.select(svgRef.current);
    svg.attr('width', width).attr('height', height);

    // Persist Group: Select or Append
    let g = svg.select<SVGGElement>('.node-group');
    if (g.empty()) {
        g = svg.append('g').attr('class', 'node-group');
    }

    // Scaling
    const radius = displayData.length > 1500 ? 3.5 : 6;
    const nodeArea = Math.PI * Math.pow(radius, 2);

    // Symbol Generators
    const symbolCircle = d3.symbol().type(d3.symbolCircle).size(nodeArea);
    const symbolSquare = d3.symbol().type(d3.symbolSquare).size(nodeArea * 1.5);
    const symbolStar = d3.symbol().type(d3.symbolStar).size(nodeArea * 2.5);

    // Position Calculation based on Layout Mode
    const dataWithPos = displayData.map((s, i) => {
      let x = centerX;
      let y = centerY;

      if (layoutMode === LayoutMode.GLOBE) {
          // Circular Globe
          const phi = Math.acos(-1 + (2 * i) / displayData.length);
          const theta = Math.sqrt(displayData.length * Math.PI) * phi;
          const r = Math.min(width, height) * 0.35;
          x = centerX + r * Math.sin(phi) * Math.cos(theta);
          y = centerY + r * Math.sin(phi) * Math.sin(theta);
      } 
      else if (layoutMode === LayoutMode.TURKEY) {
          // Rectangular / Map-like spread
          // Simple approximation of Turkey's shape (wider rectangle)
          const gridCols = Math.ceil(Math.sqrt(displayData.length * 2.5)); 
          const gridRows = Math.ceil(displayData.length / gridCols);
          const col = i % gridCols;
          const row = Math.floor(i / gridCols);
          
          const spreadX = width * 0.7;
          const spreadY = height * 0.4;
          
          x = centerX - spreadX/2 + (col / gridCols) * spreadX + (Math.random() * 10);
          y = centerY - spreadY/2 + (row / gridRows) * spreadY + (Math.random() * 10);
      }
      else {
          // Default: Phyllotaxis (Spiral)
          const spacing = radius * 2.8;
          const theta = Math.PI * (3 - Math.sqrt(5));
          const r = spacing * Math.sqrt(i) + 20; 
          const a = theta * i;
          x = centerX + r * Math.cos(a);
          y = centerY + r * Math.sin(a);
      }

      return { ...s, x, y };
    });

    const isSelected = (d: Student) => {
       if (stage === SimulationStage.NOMINATION && d.passedStage1) return true;
       if (stage === SimulationStage.GROUP_TEST && d.passedStage2) return true;
       if (stage === SimulationStage.INDIVIDUAL_EXAM && d.passedStage3) return true;
       return false;
    };

    const getOpacity = (d: Student) => {
      if (stage === SimulationStage.UNIVERSE) return 0.8;
      if (isSelected(d)) return 1;
      return 0.1; 
    };

    const getFillColor = (d: Student) => {
        if (isSelected(d)) return '#22c55e'; 
        switch (d.type) {
            case StudentType.GENIUS: return '#16a34a'; 
            case StudentType.GIFTED: return '#f59e0b'; 
            default: return '#ef4444'; 
        }
    };

    const getPath = (d: Student) => {
        switch (d.type) {
            case StudentType.GENIUS: return symbolStar(d, 0);
            case StudentType.GIFTED: return symbolSquare(d, 0);
            default: return symbolCircle(d, 0);
        }
    };

    // Render Nodes
    const nodes = g.selectAll<SVGPathElement, Student>('path.node')
      .data(dataWithPos, (d) => d.id);

    nodes.enter()
      .append('path')
      .attr('class', 'node cursor-pointer')
      .attr('d', d => getPath(d))
      .attr('transform', `translate(${centerX}, ${centerY}) scale(0)`)
      .attr('fill', d => getFillColor(d))
      .attr('stroke', d => isSelected(d) ? '#fff' : 'none')
      .attr('stroke-width', 1.5)
      .on('mouseenter', (event, d) => {
         const rect = containerRef.current?.getBoundingClientRect();
         if(rect) {
            setHoveredStudent({
                x: event.clientX - rect.left,
                y: event.clientY - rect.top,
                data: d
            });
         }
         d3.select(event.currentTarget).attr('stroke', '#fff').attr('stroke-width', 2).attr('transform', `translate(${d.x}, ${d.y}) scale(1.8)`);
      })
      .on('mouseleave', (event, d) => {
         setHoveredStudent(null);
         d3.select(event.currentTarget)
           .attr('stroke', isSelected(d) ? '#fff' : 'none')
           .attr('stroke-width', 1.5)
           .attr('transform', `translate(${d.x}, ${d.y}) scale(1)`);
      })
      .merge(nodes as any) 
      .transition()
      .duration(300) // Reduced 500 -> 300 for faster transitions
      .attr('transform', (d) => `translate(${d.x!}, ${d.y!}) scale(1)`)
      .attr('opacity', (d) => getOpacity(d))
      .attr('fill', (d) => getFillColor(d))
      .attr('stroke', d => isSelected(d) ? 'rgba(255,255,255,0.9)' : 'none')
      .attr('d', d => getPath(d)); // Ensure path updates on resize

    nodes.exit().remove();

  }, [displayData, stage, layoutMode]); 

  // Zoom Transition Effect
  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return;
    
    const width = containerRef.current.clientWidth;
    const height = 600;
    const svg = d3.select(svgRef.current);
    const g = svg.select('.node-group');

    if (g.empty()) return;

    if (isAnimating) {
        // Zoom OUT
        g.transition()
            .duration(200) // Reduced 300 -> 200
            .ease(d3.easeCubicIn)
            .attr('transform', `translate(${width/2},${height/2}) scale(0.01)`) // Zoom to near zero
            .style('opacity', 0);
    } else {
        // Zoom IN
        g.transition()
            .duration(300) // Reduced 500 -> 300
            .delay(20) // Reduced 50 -> 20
            .ease(d3.easeElasticOut.amplitude(1).period(0.5)) // Bouncy entrance
            .attr('transform', `translate(0,0) scale(1)`)
            .style('opacity', 1);
    }
  }, [isAnimating]);

  const getScoreForTooltip = (s: Student) => {
      if (stage === SimulationStage.UNIVERSE) return 0;
      if (stage === SimulationStage.NOMINATION) return s.observationScore;
      if (stage === SimulationStage.GROUP_TEST) return s.stage2Score || 0;
      return s.stage3Score || 0;
  }

  const getScoreLabel = () => {
      if (stage === SimulationStage.NOMINATION) return 'Gözlem Puanı';
      if (stage === SimulationStage.GROUP_TEST) return 'Tablet Puanı';
      if (stage === SimulationStage.INDIVIDUAL_EXAM) return 'WISC-R IQ';
      return '';
  }

  return (
    <div ref={containerRef} className="w-full bg-gray-950 rounded-xl overflow-hidden shadow-2xl border border-gray-800 relative h-[600px] group">
      <svg ref={svgRef} className="block mx-auto w-full h-full"></svg>
      
      {/* Sampling Warning */}
      {students.length > 2500 && (
        <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur px-3 py-1 rounded text-[10px] text-gray-400 border border-gray-800 pointer-events-none">
            Büyük Veri Modu: {students.length.toLocaleString()} öğrenciden 2.500 kişilik temsili örneklem gösteriliyor.
        </div>
      )}

      {/* Hover Tooltip */}
      {hoveredStudent && (
          <div 
             className="absolute z-50 pointer-events-none bg-gray-900/95 backdrop-blur border border-gray-700 p-3 rounded-lg shadow-xl text-xs w-48"
             style={{ 
                 left: hoveredStudent.x + 15, 
                 top: hoveredStudent.y - 15 
             }}
          >
             <div className="flex items-center justify-between mb-2 border-b border-gray-700 pb-1">
                <span className="text-gray-400 font-bold">Öğrenci #{hoveredStudent.data.id}</span>
                {hoveredStudent.data.type === StudentType.GENIUS && <span className="text-green-400 font-bold">DAHİ</span>}
                {hoveredStudent.data.type === StudentType.GIFTED && <span className="text-yellow-400 font-bold">ÜSTÜN</span>}
                {hoveredStudent.data.type === StudentType.NORMAL && <span className="text-red-400 font-bold">NORMAL</span>}
             </div>
             
             <div className="space-y-1">
                <div className="flex justify-between">
                    <span className="text-gray-500">Gerçek IQ:</span>
                    <span className="text-white font-mono">{hoveredStudent.data.trueIq.toFixed(0)}</span>
                </div>
                {stage > 0 && (
                    <div className="flex justify-between">
                        <span className="text-gray-500">{getScoreLabel()}:</span>
                        <span className="text-blue-300 font-mono">
                           {getScoreForTooltip(hoveredStudent.data) > 0 ? getScoreForTooltip(hoveredStudent.data).toFixed(0) : <span className="text-gray-600 italic">Girmedi</span>}
                        </span>
                    </div>
                )}
                <div className="mt-2 pt-2 border-t border-gray-800">
                    <div className="flex items-center gap-2">
                         <div className={`w-2 h-2 rounded-full ${hoveredStudent.data.passedStage1 ? 'bg-green-500' : 'bg-red-900'}`}></div>
                         <span className={hoveredStudent.data.passedStage1 ? 'text-gray-300' : 'text-gray-600'}>1. Aşama</span>
                    </div>
                    <div className="flex items-center gap-2">
                         <div className={`w-2 h-2 rounded-full ${hoveredStudent.data.passedStage2 ? 'bg-green-500' : 'bg-red-900'}`}></div>
                         <span className={hoveredStudent.data.passedStage2 ? 'text-gray-300' : 'text-gray-600'}>2. Aşama</span>
                    </div>
                    <div className="flex items-center gap-2">
                         <div className={`w-2 h-2 rounded-full ${hoveredStudent.data.passedStage3 ? 'bg-green-500' : 'bg-red-900'}`}></div>
                         <span className={hoveredStudent.data.passedStage3 ? 'text-gray-300' : 'text-gray-600'}>3. Aşama</span>
                    </div>
                </div>
             </div>
          </div>
      )}

      {/* Legend */}
      <div className="absolute top-4 right-4 bg-gray-900/80 backdrop-blur p-3 rounded-lg border border-gray-800 text-xs shadow-xl">
          <div className="text-gray-400 font-bold mb-2 border-b border-gray-700 pb-1">GÖRSEL LEJANT</div>
          <div className="space-y-2">
              <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <span className="text-gray-300">Normal</span>
              </div>
              <div className="flex items-center gap-2">
                  <div className="w-3 h-3 bg-amber-500"></div>
                  <span className="text-gray-300">Üstün (%{legendStats.giftedPercent})</span>
              </div>
              <div className="flex items-center gap-2">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="#16a34a">
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                  <span className="text-gray-300">Dahi (%{legendStats.geniusPercent})</span>
              </div>
              <div className="h-px bg-gray-700 my-1"></div>
              <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#22c55e] border border-white"></div>
                  <span className="text-white font-bold">Seçilenler</span>
              </div>
          </div>
      </div>
    </div>
  );
};
