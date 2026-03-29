'use client';

import { useRef, useEffect, useState, useCallback } from 'react';
import * as d3 from 'd3';
import { AssetImpact } from '@/types';
import { formatPercent, cn } from '@/lib/utils';

interface Props {
  impacts: AssetImpact[];
  scenario: 'yes' | 'no';
}

export default function ImpactMap({ impacts, scenario }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [tooltip, setTooltip] = useState<{ impact: AssetImpact; x: number; y: number } | null>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        setDimensions({
          width: entry.contentRect.width,
          height: entry.contentRect.height,
        });
      }
    });
    if (containerRef.current) observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  const handleMouseOver = useCallback((impact: AssetImpact, x: number, y: number) => {
    setTooltip({ impact, x, y });
  }, []);

  const handleMouseOut = useCallback(() => {
    setTooltip(null);
  }, []);

  useEffect(() => {
    if (!svgRef.current || dimensions.width === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const { width, height } = dimensions;
    const padding = 40;

    // Group impacts by sector
    const sectors = Array.from(new Set(impacts.map(i => i.sector)));
    const maxMagnitude = Math.max(...impacts.map(i => i.magnitudeEstimate));

    // Create force simulation for bubble layout
    const nodes = impacts.map((impact, idx) => ({
      ...impact,
      idx,
      radius: Math.max(24, (impact.magnitudeEstimate / maxMagnitude) * 52),
      x: width / 2 + (Math.random() - 0.5) * 100,
      y: height / 2 + (Math.random() - 0.5) * 100,
      actualDirection: scenario === 'no'
        ? (impact.direction === 'positive' ? 'negative' as const : 'positive' as const)
        : impact.direction,
      actualMagnitude: impact.magnitudeEstimate,
    }));

    const simulation = d3.forceSimulation(nodes)
      .force('charge', d3.forceManyBody().strength(5))
      .force('center', d3.forceCenter(width / 2, height / 2))
      .force('collision', d3.forceCollide<typeof nodes[0]>().radius(d => d.radius + 6))
      .force('x', d3.forceX(width / 2).strength(0.05))
      .force('y', d3.forceY(height / 2).strength(0.05))
      .stop();

    // Run simulation
    for (let i = 0; i < 200; i++) simulation.tick();

    // Clamp positions
    nodes.forEach(n => {
      n.x = Math.max(padding + n.radius, Math.min(width - padding - n.radius, n.x!));
      n.y = Math.max(padding + n.radius, Math.min(height - padding - n.radius, n.y!));
    });

    const g = svg.append('g');

    // Draw sector labels
    const sectorPositions: Record<string, { x: number; y: number }> = {};
    sectors.forEach(sector => {
      const sectorNodes = nodes.filter(n => n.sector === sector);
      const avgX = d3.mean(sectorNodes, n => n.x!) ?? width / 2;
      const avgY = d3.mean(sectorNodes, n => n.y!) ?? height / 2;
      sectorPositions[sector] = { x: avgX, y: avgY };
    });

    // Draw connection lines between same-sector nodes
    sectors.forEach(sector => {
      const sectorNodes = nodes.filter(n => n.sector === sector);
      if (sectorNodes.length > 1) {
        for (let i = 0; i < sectorNodes.length - 1; i++) {
          g.append('line')
            .attr('x1', sectorNodes[i].x!)
            .attr('y1', sectorNodes[i].y!)
            .attr('x2', sectorNodes[i + 1].x!)
            .attr('y2', sectorNodes[i + 1].y!)
            .attr('stroke', '#1E1E2A')
            .attr('stroke-width', 1)
            .attr('stroke-dasharray', '3,3');
        }
      }
    });

    // Draw bubbles
    const bubbles = g.selectAll('.bubble')
      .data(nodes)
      .enter()
      .append('g')
      .attr('class', 'bubble')
      .attr('transform', d => `translate(${d.x},${d.y})`)
      .style('cursor', 'pointer');

    // Bubble circles
    bubbles.append('circle')
      .attr('r', 0)
      .attr('fill', d => d.actualDirection === 'positive' ? 'rgba(34,197,94,0.12)' : 'rgba(239,68,68,0.12)')
      .attr('stroke', d => d.actualDirection === 'positive' ? 'rgba(34,197,94,0.5)' : 'rgba(239,68,68,0.5)')
      .attr('stroke-width', d => d.confidence === 'high' ? 2 : d.confidence === 'medium' ? 1.5 : 1)
      .attr('stroke-dasharray', d => d.confidence === 'high' ? 'none' : d.confidence === 'medium' ? '4,2' : '2,2')
      .transition()
      .duration(600)
      .delay((_, i) => i * 60)
      .attr('r', d => d.radius);

    // Ticker labels
    bubbles.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '-0.2em')
      .attr('fill', 'white')
      .attr('font-size', d => d.radius > 35 ? '11px' : '10px')
      .attr('font-weight', '600')
      .attr('font-family', "'IBM Plex Mono', monospace")
      .text(d => d.ticker)
      .style('opacity', 0)
      .transition()
      .duration(400)
      .delay((_, i) => i * 60 + 300)
      .style('opacity', 1);

    // Magnitude labels
    bubbles.append('text')
      .attr('text-anchor', 'middle')
      .attr('dy', '1em')
      .attr('fill', d => d.actualDirection === 'positive' ? '#22C55E' : '#EF4444')
      .attr('font-size', d => d.radius > 35 ? '10px' : '9px')
      .attr('font-weight', '500')
      .attr('font-family', "'IBM Plex Mono', monospace")
      .text(d => `${d.actualDirection === 'positive' ? '+' : '-'}${(d.actualMagnitude * 100).toFixed(0)}%`)
      .style('opacity', 0)
      .transition()
      .duration(400)
      .delay((_, i) => i * 60 + 300)
      .style('opacity', 1);

    // Hover interactions
    bubbles.on('mouseenter', function(event, d) {
      d3.select(this).select('circle')
        .transition()
        .duration(200)
        .attr('r', d.radius + 4)
        .attr('stroke-width', 2.5);

      const rect = containerRef.current?.getBoundingClientRect();
      if (rect) {
        handleMouseOver(d, d.x! - rect.left, d.y! - rect.top);
      }
    });

    bubbles.on('mouseleave', function(_, d) {
      d3.select(this).select('circle')
        .transition()
        .duration(200)
        .attr('r', d.radius)
        .attr('stroke-width', d.confidence === 'high' ? 2 : d.confidence === 'medium' ? 1.5 : 1);
      handleMouseOut();
    });

  }, [impacts, scenario, dimensions, handleMouseOver, handleMouseOut]);

  return (
    <div ref={containerRef} className="relative w-full h-full min-h-[400px]">
      <svg ref={svgRef} width={dimensions.width} height={dimensions.height} className="w-full h-full" />

      {/* Tooltip */}
      {tooltip && (
        <div
          className="absolute z-50 bg-surface-2 border border-border rounded-lg p-3 shadow-lg pointer-events-none max-w-[240px] animate-fade-in"
          style={{ left: tooltip.x + 16, top: tooltip.y - 10 }}
        >
          <div className="flex items-center gap-2 mb-1.5">
            <span className="number text-xs font-semibold text-text-primary">{tooltip.impact.ticker}</span>
            <span className={cn('number text-xs font-medium', tooltip.impact.direction === 'positive' ? 'text-positive' : 'text-negative')}>
              {tooltip.impact.direction === 'positive' ? '+' : '-'}{formatPercent(tooltip.impact.magnitudeEstimate, false)}
            </span>
          </div>
          <div className="text-[10px] text-text-secondary mb-1">{tooltip.impact.assetName}</div>
          <p className="text-[10px] text-text-tertiary leading-relaxed">{tooltip.impact.reasoning}</p>
          {tooltip.impact.historicalPrecedent && (
            <p className="text-[10px] text-accent/70 mt-1.5 leading-relaxed border-t border-border pt-1.5">
              {tooltip.impact.historicalPrecedent}
            </p>
          )}
          <div className="flex items-center gap-1 mt-1.5">
            <span className="text-[10px] text-text-muted">Confidence:</span>
            <span className={cn('text-[10px] font-medium',
              tooltip.impact.confidence === 'high' ? 'text-positive' :
              tooltip.impact.confidence === 'medium' ? 'text-warning' : 'text-text-muted'
            )}>
              {tooltip.impact.confidence}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
