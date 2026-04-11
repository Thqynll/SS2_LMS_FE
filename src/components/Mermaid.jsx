import React, { useState, useEffect, useRef } from 'react';
import mermaid from 'mermaid';

mermaid.initialize({
  startOnLoad: false,
  theme: 'base',
  themeVariables: {
    fontFamily: 'Inter, -apple-system, sans-serif',
    primaryColor: '#1890ff',
    primaryTextColor: '#fff',
    primaryBorderColor: '#1890ff',
    lineColor: '#b0c4de',
    secondaryColor: '#ffffff',
    tertiaryColor: '#ffffff',
    mainBkg: '#ffffff',
    nodeBorder: '#e8e8e8',
    clusterBkg: '#ffffff',
    titleColor: '#111',
    edgeLabelBackground: '#ffffff',
    nodeSpacing: 80,
    rankSpacing: 80,
  },
  mindmap: {
    useMaxWidth: true,
    padding: 40,
  }
});

// Adding custom CSS to handle the specific "Premium" look from the image
const style = document.createElement('style');
style.innerHTML = `
  .mermaid svg {
    filter: drop-shadow(0 4px 12px rgba(0,0,0,0.05));
  }
  .mindmap-node rect {
    rx: 12px;
    ry: 12px;
    stroke-width: 1.5px !important;
    stroke: #d1d1d1 !important;
    fill: #ffffff !important;
    filter: drop-shadow(0 4px 8px rgba(0,0,0,0.06));
  }
  .mindmap-node text {
    fill: #000000 !important;
    font-weight: 700 !important;
    letter-spacing: -0.01em;
  }
  /* The root node (section-1) should have the blue background */
  .mindmap-node.section-1 rect {
    fill: #1890ff !important;
    stroke: #096dd9 !important;
  }
  .mindmap-node.section-1 text {
    fill: #ffffff !important;
  }
  /* Lines */
  path.mindmap-edge {
    stroke: #8ca6c8 !important;
    stroke-width: 2.5px !important;
  }
`;
document.head.appendChild(style);

const Mermaid = ({ chart }) => {
  const containerRef = useRef(null);

  useEffect(() => {
    const renderChart = async () => {
      try {
        if (containerRef.current) {
          containerRef.current.innerHTML = '';
          const id = `mermaid-${Math.random().toString(36).substring(7)}`;
          const { svg } = await mermaid.render(id, chart);
          if (containerRef.current) {
             containerRef.current.innerHTML = svg;
          }
        }
      } catch (e) {
        console.error('Mermaid error:', e);
        if (containerRef.current) {
          containerRef.current.innerHTML = `<div style="color:red; padding:20px; text-align: left;"><pre>${e.message || e}</pre></div>`;
        }
      }
    };
    if (chart) {
        renderChart();
    }
  }, [chart]);

  return <div ref={containerRef} style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }} />;
};

export default Mermaid;
