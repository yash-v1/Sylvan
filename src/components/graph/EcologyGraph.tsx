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
  bare?: boolean;
}

const LIGHT_GROUP_COLORS: Record<OrganismGroup, string> = {
  'Flowering Plant': '#122D25',
  Tree: '#2C5E4A',
  Pollinator: '#D9F36A',
  Bird: '#7665C7',
  Mammal: '#EF865D',
  Fungus: '#A7C8B0',
  Insect: '#C49334',
  Other: '#536158',
};

const DARK_GROUP_COLORS: Record<OrganismGroup, string> = {
  'Flowering Plant': '#A7C8B0',
  Tree: '#4E9A75',
  Pollinator: '#D9F36A',
  Bird: '#9B8DF2',
  Mammal: '#EF865D',
  Fungus: '#E9D8FD',
  Insect: '#F6AD55',
  Other: '#6C8C7B',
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
  padding: 80,
};

export function EcologyGraph({
  species,
  interactions,
  selectedNodeId,
  onSelectNode,
  removedNodeId = null,
  removedEdgeIds,
  heightClass = 'h-[580px]',
  bare = false,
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
          color: groupColors[sp.organism_group] || (isDark ? '#A7C8B0' : '#122D25'),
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
            color: isDark ? '#F3EFE5' : '#122D25',
            'font-size': '11px',
            'font-weight': 600,
            'font-family': 'DM Sans, sans-serif',
            'text-valign': 'bottom',
            'text-margin-y': 8,
            'text-max-width': '115px',
            'text-wrap': 'ellipsis',
            'min-zoomed-font-size': 8,
            'text-background-color': isDark ? '#0A1713' : '#FAF7F0',
            'text-background-opacity': 0.92,
            'text-background-padding': '3px',
            'text-background-shape': 'roundrectangle',
            width: 'mapData(degree, 0, 8, 28, 52)',
            height: 'mapData(degree, 0, 8, 28, 52)',
            'border-width': 2.5,
            'border-color': isDark ? '#0A1713' : '#F3EFE5',
            'transition-property': 'opacity, width, height, border-color, border-width',
            'transition-duration': 200,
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
            color: isDark ? '#F3EFE5' : '#122D25',
            'text-background-color': isDark ? '#0A1713' : '#FAF7F0',
            'text-background-opacity': 0.94,
            'text-background-padding': '2px',
            'transition-property': 'opacity, width, line-style',
            'transition-duration': 200,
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
            'border-color': '#D9F36A',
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
            opacity: 0.07,
          },
        },
        {
          selector: 'edge.highlighted',
          style: {
            width: 3.6,
            opacity: 1,
            label: 'data(label)',
            'z-index': 15,
          },
        },
        {
          selector: 'node.removed-node',
          style: {
            'background-color': '#EF865D',
            'border-color': isDark ? '#10241E' : '#FAF7F0',
            'border-width': 4,
            opacity: 0.45,
            color: '#EF865D',
          },
        },
        {
          selector: 'edge.removed-edge',
          style: {
            'line-color': '#EF865D',
            'target-arrow-color': '#EF865D',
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

  function handleZoom(factor: number) {
    const cy = cyRef.current;
    if (!cy) return;
    cy.zoom({
      level: cy.zoom() * factor,
      renderedPosition: { x: cy.width() / 2, y: cy.height() / 2 },
    });
  }

  function handleFit() {
    cyRef.current?.fit(undefined, 80);
  }

  function handleRelayout() {
    cyRef.current
      ?.layout({
        ...COSE_LAYOUT,
        animate: true,
        animationDuration: 420,
      })
      .run();
  }

  function toggleFullscreen() {
    setIsFullscreen((v) => !v);
    setTimeout(() => {
      cyRef.current?.resize();
      cyRef.current?.fit(undefined, 80);
    }, 60);
  }

  return (
    <div
      className={
        isFullscreen
          ? 'fixed inset-3 z-50 bg-[var(--bg-canvas)] rounded-3xl border border-[var(--border-hairline)] shadow-2xl flex flex-col overflow-hidden'
          : bare
          ? 'relative w-full h-full overflow-hidden'
          : 'relative bg-[var(--bg-surface)] rounded-3xl border border-[var(--border-hairline)] overflow-hidden'
      }
    >
      {/* Floating Frosted Graph Controls */}
      <div className="absolute top-4 right-4 z-10 flex items-center gap-1 bg-[var(--bg-glass)] backdrop-blur-xl border border-[var(--border-hairline)] rounded-full px-2 py-1 shadow-sm">
        <button
          type="button"
          onClick={() => handleZoom(1.22)}
          className="p-1.5 rounded-full btn-tertiary"
          title="Zoom in"
        >
          <ZoomIn className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={() => handleZoom(0.8)}
          className="p-1.5 rounded-full btn-tertiary"
          title="Zoom out"
        >
          <ZoomOut className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={handleFit}
          className="p-1.5 rounded-full btn-tertiary"
          title="Reset view (fit to screen)"
        >
          <Scan className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={handleRelayout}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs btn-tertiary"
          title="Re-distribute nodes"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Layout</span>
        </button>
        <button
          type="button"
          onClick={() => setShowEdgeLabels((v) => !v)}
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs transition-colors ${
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
          className="p-1.5 rounded-full btn-tertiary"
          title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
        >
          {isFullscreen ? <Minimize className="w-3.5 h-3.5" /> : <Maximize className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Persistent Legend */}
      <div className="hidden sm:flex absolute bottom-20 lg:bottom-5 left-4 z-10 flex-wrap items-center gap-x-3.5 gap-y-1 bg-[var(--bg-glass)] backdrop-blur-xl border border-[var(--border-hairline)] rounded-full px-4 py-2 font-mono-tech text-[10px] text-[var(--ink-secondary)]">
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
          <div className="bg-[var(--bg-glass)] backdrop-blur-xl border border-[var(--border-hairline)] rounded-2xl px-6 py-4 text-center shadow-lg">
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
