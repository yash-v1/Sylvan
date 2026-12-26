import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Compass, Filter, List, Network, Search, Shuffle } from 'lucide-react';
import {
  getAllInteractions,
  getAllSpecies,
  getInteractionsForSpecies,
  getSpeciesBySlug,
  INTERACTION_LABELS,
} from '../lib/data';
import { EcologyGraph } from '../components/graph/EcologyGraph';
import { NodeInspector } from '../components/graph/NodeInspector';
import { SpeciesAvatar } from '../components/species/SpeciesAvatar';
import type { InteractionType } from '../types/botanica';

const FILTER_OPTIONS: Array<{ value: 'all' | InteractionType; label: string }> = [
  { value: 'all', label: 'All' },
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

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(() =>
    focusParam ? getSpeciesBySlug(focusParam)?.id ?? null : null
  );
  const [typeFilter, setTypeFilter] = useState<'all' | InteractionType>('all');
  const [nodeSearch, setNodeSearch] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [mobileMode, setMobileMode] = useState<'graph' | 'list'>('graph');

  const filteredInteractions = useMemo(() => {
    if (typeFilter === 'all') return allInteractions;
    return allInteractions.filter((i) => i.interaction_type === typeFilter);
  }, [allInteractions, typeFilter]);

  const selectedSpecies = useMemo(
    () => (selectedNodeId ? getSpeciesBySlug(selectedNodeId) ?? null : null),
    [selectedNodeId]
  );

  function handleSurpriseMe() {
    const connectedIds = Array.from(
      new Set(
        allInteractions.flatMap((i) =>
          i.target_species_id ? [i.source_species_id, i.target_species_id] : [i.source_species_id]
        )
      )
    );
    const pool = connectedIds.length > 0 ? connectedIds : allSpecies.map((s) => s.id);
    const pick = pool[Math.floor(Math.random() * pool.length)];
    if (pick) setSelectedNodeId(pick);
  }

  function handleNodeSearchChange(val: string) {
    setNodeSearch(val);
    const q = val.trim().toLowerCase();
    if (!q) return;
    const match = allSpecies.find(
      (s) =>
        s.common_name.toLowerCase().includes(q) ||
        s.scientific_name.toLowerCase().includes(q)
    );
    if (match) {
      setSelectedNodeId(match.id);
    }
  }

  return (
    <div className="space-y-5">
      {/* Clean Header & Controls */}
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-baseline gap-3">
          <h1 className="font-editorial text-3xl font-medium text-[var(--ink-primary)] flex items-center gap-2">
            <Compass className="w-5 h-5 text-[var(--accent-primary)]" />
            Ecological Network
          </h1>
          <span className="font-mono-tech text-[11px] text-[var(--ink-muted)]">
            {allSpecies.length} taxa &bull; {filteredInteractions.length} edges
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={nodeSearch}
              onChange={(e) => handleNodeSearchChange(e.target.value)}
              placeholder="Locate organism…"
              className="w-36 sm:w-44 pl-8 pr-3 py-1.5 rounded-full bg-transparent border border-[var(--border-hairline)] text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent-primary)]"
            />
          </div>

          <button
            type="button"
            onClick={handleSurpriseMe}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full btn-primary text-xs"
          >
            <Shuffle className="w-3.5 h-3.5" />
            Surprise Me
          </button>

          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full btn-secondary text-xs"
          >
            <Filter className="w-3.5 h-3.5" />
            Filters
          </button>

          <button
            type="button"
            onClick={() => setMobileMode((m) => (m === 'graph' ? 'list' : 'graph'))}
            className="sm:hidden inline-flex items-center gap-1 px-3 py-1.5 rounded-full btn-secondary text-xs"
          >
            {mobileMode === 'graph' ? <List className="w-3.5 h-3.5" /> : <Network className="w-3.5 h-3.5" />}
            {mobileMode === 'graph' ? 'Index' : 'Graph'}
          </button>
        </div>
      </header>

      {/* Collapsible Filter Strip */}
      {showFilters && (
        <div className="flex flex-wrap gap-1.5">
          {FILTER_OPTIONS.map((opt) => {
            const active = typeFilter === opt.value;
            const dotColor =
              opt.value !== 'all' ? INTERACTION_LABELS[opt.value].hex : undefined;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setTypeFilter(opt.value)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs transition-colors ${
                  active ? 'btn-primary' : 'btn-secondary'
                }`}
              >
                {dotColor && (
                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: dotColor }} />
                )}
                {opt.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Spacious Graph Workspace + Contextual Slide-In Drawer */}
      <div className="relative">
        <div className={mobileMode === 'list' ? 'hidden sm:block' : 'block'}>
          <EcologyGraph
            species={allSpecies}
            interactions={filteredInteractions}
            selectedNodeId={selectedNodeId}
            onSelectNode={setSelectedNodeId}
          />
        </div>

        {/* Mobile Compact List Mode */}
        {mobileMode === 'list' && (
          <div className="sm:hidden space-y-2.5">
            {allSpecies.map((sp) => {
              const count = getInteractionsForSpecies(sp.id).length;
              return (
                <button
                  key={sp.id}
                  type="button"
                  onClick={() => setSelectedNodeId(sp.id)}
                  className="w-full p-3.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] flex items-center justify-between gap-3 text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <SpeciesAvatar src={sp.image_url} alt={sp.common_name} size="sm" />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[var(--ink-primary)] truncate">
                        {sp.common_name}
                      </p>
                      <p className="text-xs italic text-[var(--ink-secondary)] truncate">
                        {sp.scientific_name}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono-tech text-[10px] px-2.5 py-1 rounded-md bg-[var(--bg-elevated)] text-[var(--ink-primary)] shrink-0">
                    {count} links
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {/* Contextual Slide-In Specimen Drawer */}
        {selectedSpecies && (
          <div className="mt-4 sm:mt-0 sm:absolute sm:right-4 sm:top-16 sm:bottom-4 z-20 sm:w-[340px] overflow-y-auto no-scrollbar">
            <NodeInspector
              species={selectedSpecies}
              onSelectSpecies={(id) => setSelectedNodeId(id)}
              onClose={() => setSelectedNodeId(null)}
            />
          </div>
        )}
      </div>
    </div>
  );
}
