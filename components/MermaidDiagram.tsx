import React, { useEffect, useRef } from 'react';

declare global {
  interface Window {
    mermaid: any;
  }
}

interface MermaidDiagramProps {
  chart: string;
}

const MermaidDiagram: React.FC<MermaidDiagramProps> = ({ chart }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const isGantt = chart.trimStart().startsWith('gantt');
  const isSankey = chart.trimStart().startsWith('sankey-beta');

  useEffect(() => {
    const renderChart = async () => {
      if (window.mermaid) {
        window.mermaid.initialize({ 
          startOnLoad: false,
          theme: 'dark',
          securityLevel: 'loose',
          fontFamily: 'Inter',
          themeVariables: {
            fontSize: '16px'
          },
          gantt: {
            barHeight: 32,
            fontSize: 16,
            leftPadding: 120,
            rightPadding: 60,
            topPadding: 40,
            numberSectionStyles: 4
          },
          sankey: {
            nodeAlignment: 'justify'
          }
        });
        
        if (containerRef.current) {
           try {
             const id = `mermaid-${Math.random().toString(36).substr(2, 9)}`;
             // Clear previous content
             containerRef.current.innerHTML = '';
             const { svg } = await window.mermaid.render(id, chart);
             containerRef.current.innerHTML = svg;
             const svgElement = containerRef.current.querySelector('svg') as SVGElement | null;
             if (svgElement) {
               svgElement.style.maxWidth = 'none';
               svgElement.style.width = isGantt ? '1400px' : '100%';
               svgElement.style.height = 'auto';

               if (isSankey) {
                 svgElement.style.background = '#f8fafc';
                 svgElement.style.borderRadius = '10px';
                 svgElement.style.padding = '8px';
               }

               if (isSankey) {
                 const sankeyLabelColor = '#334155';
                 const linkPalette = ['#93c5fd', '#67e8f9', '#86efac', '#fcd34d', '#f9a8d4', '#c4b5fd', '#fdba74'];
                 const allPaths = Array.from(svgElement.querySelectorAll('path')) as SVGPathElement[];
                 let colorIndex = 0;

                 allPaths.forEach((path) => {
                   const className = (path.getAttribute('class') || '').toLowerCase();
                   const strokeWidthAttr = Number(path.getAttribute('stroke-width') || path.style.strokeWidth || '0');
                   let isLikelyFlow = className.includes('link') || className.includes('sankey') || strokeWidthAttr >= 6;

                   if (!isLikelyFlow) {
                     try {
                       const box = path.getBBox();
                       if (box.width > 160 && box.height > 12) {
                         isLikelyFlow = true;
                       }
                     } catch {
                       // Ignore bbox failures for non-rendered paths.
                     }
                   }

                   if (isLikelyFlow) {
                     const color = linkPalette[colorIndex % linkPalette.length];
                     path.style.stroke = color;
                     path.style.strokeOpacity = '0.95';
                     path.style.fill = color;
                     path.style.fillOpacity = '0.58';
                     path.style.strokeLinecap = 'round';
                     path.style.filter = 'drop-shadow(0 0 4px rgba(255,255,255,0.2))';
                     if (!strokeWidthAttr || strokeWidthAttr < 4) {
                       path.style.strokeWidth = '6';
                     }
                     colorIndex += 1;
                   }
                 });

                 const allLabels = Array.from(svgElement.querySelectorAll('text'));
                 allLabels.forEach((label) => {
                   label.setAttribute('fill', sankeyLabelColor);
                   label.style.fill = sankeyLabelColor;
                   label.setAttribute('font-weight', '600');
                 });

                 const allLabelSpans = Array.from(svgElement.querySelectorAll('tspan'));
                 allLabelSpans.forEach((span) => {
                   span.setAttribute('fill', sankeyLabelColor);
                   span.style.fill = sankeyLabelColor;
                 });

                 const nodes = Array.from(svgElement.querySelectorAll('rect'));
                 nodes.forEach((node) => {
                   node.setAttribute('stroke', '#334155');
                   node.setAttribute('stroke-opacity', '0.6');
                 });
               }
             }
           } catch (error) {
             console.error('Mermaid failed to render:', error);
             containerRef.current.innerHTML = '<div class="text-red-500 p-4">Error rendering diagram</div>';
           }
        }
      }
    };
    
    // Slight delay to ensure scripts loaded
    setTimeout(renderChart, 100);
  }, [chart]);

  return <div className={`mermaid-wrapper w-full overflow-x-auto flex justify-center py-4 rounded-lg ${isSankey ? 'bg-slate-100 border border-slate-300' : 'bg-slate-950'}`} ref={containerRef}></div>;
};

export default MermaidDiagram;