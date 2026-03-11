import React, { useEffect, useRef } from 'react';
import mermaid from 'mermaid';

mermaid.initialize({
    startOnLoad: true,
    theme: 'dark',
    securityLevel: 'loose',
    fontFamily: 'Inter, sans-serif'
});

export default function Mermaid({ chart }) {
    const containerRef = useRef(null);

    useEffect(() => {
        if (chart && containerRef.current) {
            // Clear previous content
            containerRef.current.innerHTML = '';

            const renderChart = async () => {
                try {
                    // Generate a unique ID for the mermaid container
                    const id = `mermaid-${Date.now()}`;
                    const { svg } = await mermaid.render(id, chart);
                    containerRef.current.innerHTML = svg;
                } catch (error) {
                    console.error("Mermaid parsing error:", error);
                    containerRef.current.innerHTML = `<div style="color: #ef4444; padding: 1rem; border: 1px dashed #ef4444;">Failed to render diagram. Syntax error in Mermaid code.</div>`;
                }
            };

            renderChart();
        }
    }, [chart]);

    if (!chart) return null;

    return (
        <div
            ref={containerRef}
            style={{
                marginTop: '1.5rem',
                padding: '1rem',
                background: 'rgba(0, 0, 0, 0.2)',
                borderRadius: '0.5rem',
                overflowX: 'auto',
                display: 'flex',
                justifyContent: 'center'
            }}
        />
    );
}
