import { useEffect, useRef, useState } from 'react';
import cytoscape, { type Core, type ElementDefinition } from 'cytoscape';
import { Maximize2, RefreshCw, Tag } from 'lucide-react';
import { INTERACTION_LABELS } from '../../lib/data';
import { getNeighborIds } from '../../lib/graph';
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

const GROUP_COLORS: Record<OrganismGroup, string> = {
  'Flowering Plant': '#1B3B2B',
  Tree: '#254F3A',
  Pollinator: '#D97706',
  Bird: '#0284C7',
  Mammal: '#8C6239',
  Fungus: '#7C3AED',
  Insect: '#B45309',
  Other: '#5E7E67',
};

export function EcologyGraph({
  species,
  interactions,
  selectedNodeId,
  onSelectNode,
  removedNodeId = null,
  removedEdgeIds,
  heightClass = 'h-[520px] lg:h-[600px]',
}: EcologyGraphProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const cyRef = useRef<Core | null>(null);
  const [showEdgeLabels, setShowEdgeLabels] = useState(false);

  // Build Cytoscape instance whenever the underlying species/interactions change
  useEffect(() => {
    if (!containerRef.current) return;

    const speciesIds = new Set(species.map((s) => s.id));
    const elements: ElementDefinition[] = [
      ...species.map((sp) => ({
        data: {
          id: sp.id,
          label: sp.common_name,
          scientific: sp.scientific_name,
          color: GROUP_COLORS[sp.organism_group] || '#1B3B2B',
        },
      })),
      ...interactions
        .filter((e) => e.target_species_id && speciesIds.has(e.source_species_id) && speciesIds.has(e.target_species_id))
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
            color: '#14281D',
            'font-size': '11px',
            'font-weight': 600,
            'font-family': 'Plus Jakarta Sans, sans-serif',
            'text-valign': 'bottom',
            'text-margin-y': 6,
            'text-background-color': '#F7F6F2',
            'text-background-opacity': 0.85,
            'text-background-padding': '2px',
            'text-background-shape': 'roundrectangle',
            width: 34,
            height: 34,
            'border-width': 2,
            'border-color': '#FFFFFF',
            'transition-property': 'opacity, width, height, border-color, border-width',
            'transition-duration': 180,
          },
        },
        {
          selector: 'edge',
          style: {
            width: 2,
            'line-color': 'data(color)',
            'target-arrow-color': 'data(color)',
            'target-arrow-shape': 'triangle',
            'curve-style': 'bezier',
            opacity: 0.72,
            'font-size': '9px',
            color: '#395243',
            'text-background-color': '#FFFFFF',
            'text-background-opacity': 0.9,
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
            width: 44,
            height: 44,
            'border-width': 4,
            'border-color': '#14281D',
            'z-index': 20,
          },
        },
        {
          selector: 'node.dimmed',
          style: {
            opacity: 0.25,
          },
        },
        {
          selector: 'edge.dimmed',
          style: {
            opacity: 0.14,
          },
        },
        {
          selector: 'edge.highlighted',
          style: {
            width: 3.2,
            opacity: 1,
            label: 'data(label)',
            'z-index': 15,
          },
        },
        {
          selector: 'node.removed-node',
          style: {
            'background-color': '#DC2626',
            'border-color': '#FEE2E2',
            'border-width': 4,
            opacity: 0.45,
            color: '#991B1B',
          },
        },
        {
          selector: 'edge.removed-edge',
          style: {
            'line-color': '#DC2626',
            'target-arrow-color': '#DC2626',
            'line-style': 'dashed',
            width: 3,
            opacity: 0.95,
            label: 'data(label)',
          },
        },
      ],
      layout: {
        name: 'cose',
        animate: false,
        nodeRepulsion: () => 9000,
        idealEdgeLength: () => 115,
        padding: 36,
      },
      minZoom: 0.4,
      maxZoom: 2.2,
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
  }, [species, interactions]);

  // Apply selection, 1-hop neighborhood highlight, edge labels, and What-If removal states
  useEffect(() => {
    const cy = cyRef.current;
    if (!cy) return;

    cy.batch(() => {
      cy.elements().removeClass('selected-node dimmed highlighted removed-node removed-edge with-label');

      if (showEdgeLabels) {
        cy.edges().addClass('with-label');
      }

      if (removedNodeId) {
        const remNode = cy.getElementById(removedNodeId);
        remNode.addClass('removed-node');

        if (removedEdgeIds) {
          removedEdgeIds.forEach((eid) => {
            cy.getElementById(eid).addClass('removed-edge');
          });
        }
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

  function handleFit() {
    cyRef.current?.fit(undefined, 36);
  }

  function handleRelayout() {
    cyRef.current
      ?.layout({
        name: 'cose',
        animate: true,
        animationDuration: 350,
        nodeRepulsion: () => 9000,
        idealEdgeLength: () => 115,
        padding: 36,
      })
      .run();
  }

  return (
    <div className="relative bg-white rounded-2xl border border-[#DCE5DC] overflow-hidden">
      {/* Toolbar */}
      <div className="absolute top-3 right-3 z-10 flex items-center gap-1.5 bg-white/90 backdrop-blur-sm border border-[#DCE5DC] rounded-full px-2 py-1 shadow-xs">
        <button
          type="button"
          onClick={() => setShowEdgeLabels((v) => !v)}
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
            showEdgeLabels
              ? 'bg-[#1B3B2B] text-white'
              : 'text-[#395243] hover:bg-[#EEF3EE]'
          }`}
          title="Toggle relationship labels on all edges"
        >
          <Tag className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Labels</span>
        </button>
        <button
          type="button"
          onClick={handleRelayout}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium text-[#395243] hover:bg-[#EEF3EE] transition-colors"
          title="Re-run force layout"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Layout</span>
        </button>
        <button
          type="button"
          onClick={handleFit}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium text-[#395243] hover:bg-[#EEF3EE] transition-colors"
          title="Fit network to view"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Graph Canvas */}
      <div ref={containerRef} className={`w-full ${heightClass}`} />
    </div>
  );
}
