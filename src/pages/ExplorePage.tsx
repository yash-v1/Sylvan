import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Compass } from 'lucide-react';
import {
  getAllInteractions,
  getAllSpecies,
  getSpeciesBySlug,
  INTERACTION_LABELS,
} from '../lib/data';
import { EcologyGraph } from '../components/graph/EcologyGraph';
import { NodeInspector } from '../components/graph/NodeInspector';
import type { InteractionType } from '../types/botanica';

const FILTER_OPTIONS: Array<{ value: 'all' | InteractionType; label: string }> = [
  { value: 'all', label: 'All Interactions' },
  { value: 'pollination', label: 'Pollination' },
  { value: 'herbivory', label: 'Herbivory' },
  { value: 'seed_dispersal', label: 'Seed Dispersal' },
  { value: 'host_parasite', label: 'Host / Parasite' },
  { value: 'mutualism', label: 'Mutualism' },
];

export function ExplorePage() {
  const [params] = useSearchParams();
  const focusParam = params.get('focus');

  const allSpecies = useMemo(() => getAllSpecies(), []);
  const allInteractions = useMemo(() => getAllInteractions(), []);

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(
    () => (focusParam ? getSpeciesBySlug(focusParam)?.id ?? null : null)
  );
  const [typeFilter, setTypeFilter] = useState<'all' | InteractionType>('all');

  const filteredInteractions = useMemo(() => {
    if (typeFilter === 'all') return allInteractions;
    return allInteractions.filter((i) => i.interaction_type === typeFilter);
  }, [allInteractions, typeFilter]);

  const selectedSpecies = useMemo(
    () => (selectedNodeId ? getSpeciesBySlug(selectedNodeId) ?? null : null),
    [selectedNodeId]
  );

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl border border-[#DCE5DC] p-5 sm:p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EEF3EE] text-[#1B3B2B] text-xs font-medium mb-2">
              <Compass className="w-3.5 h-3.5" />
              Ecological Relationship Network
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#14281D]">
              Explore Documented Connections
            </h1>
            <p className="text-sm text-[#5E7E67] mt-1">
              {allSpecies.length} organisms &bull; {filteredInteractions.length} documented GloBI interactions. Click any node to highlight its neighborhood.
            </p>
          </div>
        </div>

        {/* Interaction Type Filters + Legend */}
        <div className="flex flex-wrap items-center gap-2 mt-4 pt-4 border-t border-[#EEF3EE]">
          {FILTER_OPTIONS.map((opt) => {
            const active = typeFilter === opt.value;
            const dotColor =
              opt.value !== 'all' ? INTERACTION_LABELS[opt.value].hex : undefined;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setTypeFilter(opt.value)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  active
                    ? 'bg-[#1B3B2B] text-white'
                    : 'bg-[#EEF3EE] text-[#395243] hover:bg-[#DCE5DC]'
                }`}
              >
                {dotColor && (
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: dotColor }}
                  />
                )}
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        <div className="lg:col-span-2">
          <EcologyGraph
            species={allSpecies}
            interactions={filteredInteractions}
            selectedNodeId={selectedNodeId}
            onSelectNode={setSelectedNodeId}
          />
        </div>
        <div>
          <NodeInspector
            species={selectedSpecies}
            onSelectSpecies={(id) => setSelectedNodeId(id)}
          />
        </div>
      </div>
    </div>
  );
}
