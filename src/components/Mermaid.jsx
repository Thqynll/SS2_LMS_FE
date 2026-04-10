import React, { useState, useEffect, useRef } from 'react';
import mermaid from 'mermaid';

mermaid.initialize({
  startOnLoad: false,
  theme: 'base',
  themeVariables: {
    fontFamily: 'Inter, -apple-system, sans-serif',
    primaryColor: '#e6f7ff',
    primaryBorderColor: '#1890ff',
    lineColor: '#b0c4de',
    textColor: '#111',
    nodeBorder: '#1890ff',
    mainBkg: '#fff',
  },
  mindmap: {
      padding: 15,
      direction: 'right'
  }
});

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
