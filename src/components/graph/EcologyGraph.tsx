import { useEffect, useRef, useState } from 'react';
import cytoscape, { type Core, type ElementDefinition } from 'cytoscape';
import {
  Maximize,
  Minimize,
  RefreshCw,
  Scan,
  Tag,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { INTERACTION_LABELS } from '../../lib/data';
import { getNeighborIds } from '../../lib/graph';
import { useTheme } from '../../lib/theme';
import type { EcologicalInteraction, OrganismGroup, Species } from '../../types/botanica';

interface EcologyGraphProps {
  species: Species[];
  interactions: EcologicalInteraction[];
  selectedNodeId: string | null;
  onSelectNode: (speciesId: string | null) => void;
  removedNodeId?: string | null;
  removedEdgeIds?: Set<string>;
  heightClass?: string;
}

const LIGHT_GROUP_COLORS: Record<OrganismGroup, string> = {
  'Flowering Plant': '#2E7D5B',
  Tree: '#226146',
  Pollinator: '#6549D8',
  Bird: '#3B82A6',
  Mammal: '#E76F51',
  Fungus: '#D5AD38',
  Insect: '#6549D8',
  Other: '#747B74',
};

const DARK_GROUP_COLORS: Record<OrganismGroup, string> = {
  'Flowering Plant': '#34D399',
  Tree: '#10B981',
  Pollinator: '#A78BFA',
  Bird: '#60A5FA',
  Mammal: '#FF795B',
  Fungus: '#E8C547',
  Insect: '#A78BFA',
  Other: '#B5B5B5',
};

const COSE_LAYOUT: cytoscape.CoseLayoutOptions = {
  name: 'cose',
  animate: false,
  nodeRepulsion: () => 52000,
  idealEdgeLength: () => 230,
  edgeElasticity: () => 120,
  gravity: 0.2,
  nodeOverlap: 36,
  numIter: 1500,
  padding: 72,
};

export function EcologyGraph({
  species,
  interactions,
  selectedNodeId,
  onSelectNode,
  removedNodeId = null,
  removedEdgeIds,
  heightClass = 'h-[calc(100vh-260px)] min-h-[560px]',
}: EcologyGraphProps) {
  const { theme } = useTheme();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const cyRef = useRef<Core | null>(null);
  const [showEdgeLabels, setShowEdgeLabels] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const isDark = theme === 'dark';
  const groupColors = isDark ? DARK_GROUP_COLORS : LIGHT_GROUP_COLORS;

  const visibleEdges = interactions.filter((e) => {
    const ids = new Set(species.map((s) => s.id));
    return e.target_species_id && ids.has(e.source_species_id) && ids.has(e.target_species_id);
  });

  useEffect(() => {
    if (!containerRef.current) return;

    const speciesIds = new Set(species.map((s) => s.id));
    const degreeMap = new Map<string, number>();
    for (const sp of species) degreeMap.set(sp.id, 0);
    for (const e of interactions) {
      if (e.target_species_id && speciesIds.has(e.source_species_id) && speciesIds.has(e.target_species_id)) {
        degreeMap.set(e.source_species_id, (degreeMap.get(e.source_species_id) ?? 0) + 1);
        degreeMap.set(e.target_species_id, (degreeMap.get(e.target_species_id) ?? 0) + 1);
      }
    }

    const elements: ElementDefinition[] = [
      ...species.map((sp) => ({
        data: {
          id: sp.id,
          label: sp.common_name,
          scientific: sp.scientific_name,
          degree: degreeMap.get(sp.id) ?? 0,
          color: groupColors[sp.organism_group] || (isDark ? '#8296FF' : '#536FE5'),
        },
      })),
      ...interactions
        .filter(
          (e) =>
            e.target_species_id &&
            speciesIds.has(e.source_species_id) &&
            speciesIds.has(e.target_species_id)
        )
        .map((e) => ({
          data: {
            id: e.id,
            source: e.source_species_id,
            target: e.target_species_id!,
            label: INTERACTION_LABELS[e.interaction_type].label,
            color: INTERACTION_LABELS[e.interaction_type].hex,
            interactionType: e.interaction_type,
          },
        })),
    ];

    const cy = cytoscape({
      container: containerRef.current,
      elements,
      style: [
        {
          selector: 'node',
          style: {
            'background-color': 'data(color)',
            label: 'data(label)',
            color: isDark ? '#FFFFFF' : '#26372D',
            'font-size': '11px',
            'font-weight': 600,
            'font-family': 'DM Sans, sans-serif',
            'text-valign': 'bottom',
            'text-margin-y': 8,
            'text-max-width': '115px',
            'text-wrap': 'ellipsis',
            'min-zoomed-font-size': 8,
            'text-background-color': isDark ? '#000000' : '#F5F2E9',
            'text-background-opacity': 0.92,
            'text-background-padding': '3px',
            'text-background-shape': 'roundrectangle',
            width: 'mapData(degree, 0, 8, 28, 52)',
            height: 'mapData(degree, 0, 8, 28, 52)',
            'border-width': 2.5,
            'border-color': isDark ? '#000000' : '#F5F2E9',
            'transition-property': 'opacity, width, height, border-color, border-width',
            'transition-duration': 180,
          },
        },
        {
          selector: 'edge',
          style: {
            width: 1.8,
            'line-color': 'data(color)',
            'target-arrow-color': 'data(color)',
            'target-arrow-shape': 'triangle',
            'arrow-scale': 0.9,
            'curve-style': 'bezier',
            opacity: isDark ? 0.65 : 0.6,
            'font-size': '9px',
            'font-family': 'DM Sans, sans-serif',
            color: isDark ? '#FFFFFF' : '#26372D',
            'text-background-color': isDark ? '#000000' : '#F5F2E9',
            'text-background-opacity': 0.94,
            'text-background-padding': '2px',
            'transition-property': 'opacity, width, line-style',
            'transition-duration': 180,
          },
        },
        {
          selector: 'edge.with-label',
          style: {
            label: 'data(label)',
          },
        },
        {
          selector: 'node.selected-node',
          style: {
            width: 56,
            height: 56,
            'border-width': 4,
            'border-color': isDark ? '#52B788' : '#2D6A4F',
            'z-index': 20,
          },
        },
        {
          selector: 'node.dimmed',
          style: {
            opacity: 0.16,
          },
        },
        {
          selector: 'edge.dimmed',
          style: {
            opacity: 0.08,
          },
        },
        {
          selector: 'edge.highlighted',
          style: {
            width: 3.5,
            opacity: 1,
            label: 'data(label)',
            'line-style': 'dashed',
            'line-dash-pattern': [8, 4],
            'z-index': 15,
          },
        },
        {
          selector: 'node.removed-node',
          style: {
            'background-color': '#D58C78',
            'border-color': isDark ? '#20232B' : '#FFFFFF',
            'border-width': 4,
            opacity: 0.5,
            color: '#D58C78',
          },
        },
        {
          selector: 'edge.removed-edge',
          style: {
            'line-color': '#D58C78',
            'target-arrow-color': '#D58C78',
            'line-style': 'dashed',
            width: 3.2,
            opacity: 0.95,
            label: 'data(label)',
          },
        },
      ],
      layout: COSE_LAYOUT,
      minZoom: 0.3,
      maxZoom: 2.5,
    });

    cy.on('tap', 'node', (evt) => {
      onSelectNode(evt.target.id());
    });

    cy.on('tap', (evt) => {
      if (evt.target === cy) {
        onSelectNode(null);
      }
    });

    cyRef.current = cy;

    return () => {
      cy.destroy();
      cyRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [species, interactions, theme]);

  useEffect(() => {
    const cy = cyRef.current;
    if (!cy) return;

    cy.batch(() => {
      cy.elements().removeClass('selected-node dimmed highlighted removed-node removed-edge with-label');

      if (showEdgeLabels) {
        cy.edges().addClass('with-label');
      }

      if (removedNodeId) {
        cy.getElementById(removedNodeId).addClass('removed-node');
        removedEdgeIds?.forEach((eid) => {
          cy.getElementById(eid).addClass('removed-edge');
        });
        return;
      }

      if (selectedNodeId) {
        const neighbors = getNeighborIds(selectedNodeId, interactions);
        cy.nodes().forEach((n) => {
          const id = n.id();
          if (id === selectedNodeId) {
            n.addClass('selected-node');
          } else if (!neighbors.has(id)) {
            n.addClass('dimmed');
          }
        });

        cy.edges().forEach((e) => {
          const src = e.data('source');
          const tgt = e.data('target');
          if (src === selectedNodeId || tgt === selectedNodeId) {
            e.addClass('highlighted');
          } else {
            e.addClass('dimmed');
          }
        });
      }
    });
  }, [selectedNodeId, removedNodeId, removedEdgeIds, showEdgeLabels, interactions]);

  // Ecosystem Awakening: subtle travelling pulse on highlighted edges
  useEffect(() => {
    const cy = cyRef.current;
    if (!cy || !selectedNodeId || removedNodeId) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    let offset = 0;
    const timer = window.setInterval(() => {
      offset = (offset - 1) % 24;
      cy.edges('.highlighted').style('line-dash-offset', offset);
    }, 65);

    return () => window.clearInterval(timer);
  }, [selectedNodeId, removedNodeId]);

  function handleZoom(factor: number) {
    const cy = cyRef.current;
    if (!cy) return;
    cy.zoom({
      level: cy.zoom() * factor,
      renderedPosition: { x: cy.width() / 2, y: cy.height() / 2 },
    });
  }

  function handleFit() {
    cyRef.current?.fit(undefined, 72);
  }

  function handleRelayout() {
    cyRef.current
      ?.layout({
        ...COSE_LAYOUT,
        animate: true,
        animationDuration: 400,
      })
      .run();
  }

  function toggleFullscreen() {
    setIsFullscreen((v) => !v);
    setTimeout(() => {
      cyRef.current?.resize();
      cyRef.current?.fit(undefined, 72);
    }, 60);
  }

  return (
    <div
      className={
        isFullscreen
          ? 'fixed inset-4 z-50 bg-[var(--bg-canvas)] rounded-2xl border border-[var(--border-hairline)] shadow-2xl flex flex-col overflow-hidden'
          : 'relative overflow-hidden'
      }
    >
      {/* Clean Graph Controls */}
      <div className="absolute top-3.5 right-3.5 z-10 flex items-center gap-1 bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-xl px-2 py-1 shadow-sm">
        <button
          type="button"
          onClick={() => handleZoom(1.22)}
          className="p-1.5 rounded-lg btn-tertiary"
          title="Zoom in"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => handleZoom(0.8)}
          className="p-1.5 rounded-lg btn-tertiary"
          title="Zoom out"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={handleFit}
          className="p-1.5 rounded-lg btn-tertiary"
          title="Reset view"
        >
          <Scan className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={handleRelayout}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs btn-tertiary"
          title="Re-distribute nodes"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Layout</span>
        </button>
        <button
          type="button"
          onClick={() => setShowEdgeLabels((v) => !v)}
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs transition-colors ${
            showEdgeLabels ? 'btn-primary' : 'btn-tertiary'
          }`}
          title="Toggle relationship labels"
        >
          <Tag className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Labels</span>
        </button>
        <button
          type="button"
          onClick={toggleFullscreen}
          className="p-1.5 rounded-lg btn-tertiary"
          title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
        >
          {isFullscreen ? <Minimize className="w-3.5 h-3.5" /> : <Maximize className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Persistent Legend */}
      <div className="hidden sm:flex absolute bottom-3.5 left-3.5 z-10 flex-wrap items-center gap-x-3.5 gap-y-1 bg-[var(--bg-surface)]/95 border border-[var(--border-hairline)] rounded-xl px-3.5 py-2 font-mono-tech text-[10px] text-[var(--ink-secondary)] shadow-xs">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: groupColors['Flowering Plant'] }} /> Plants
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: groupColors.Pollinator }} /> Pollinators
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: groupColors.Bird }} /> Birds
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: groupColors.Mammal }} /> Mammals
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: groupColors.Fungus }} /> Fungi
        </span>
      </div>

      {/* Empty State Overlay */}
      {visibleEdges.length === 0 && (
        <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
          <div className="bg-[var(--bg-surface)] border border-[var(--border-hairline)] rounded-2xl px-6 py-4 text-center shadow-lg">
            <p className="font-editorial text-lg text-[var(--ink-primary)]">
              No interactions match this filter
            </p>
            <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
              Select &ldquo;All&rdquo; or another relationship category.
            </p>
          </div>
        </div>
      )}

      <div
        ref={containerRef}
        className={isFullscreen ? 'w-full flex-1' : `w-full ${heightClass}`}
      />
    </div>
  );
}
