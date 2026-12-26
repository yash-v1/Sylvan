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
  const [showFilters, setShowFilters] = useState(true);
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
    <div className="relative w-full h-[100dvh] overflow-hidden bg-[var(--bg-canvas)]">
      {/* Desktop/Tablet & Mobile Graph Canvas */}
      <div className={`w-full h-full ${mobileMode === 'list' ? 'hidden sm:block' : 'block'}`}>
        <EcologyGraph
          species={allSpecies}
          interactions={filteredInteractions}
          selectedNodeId={selectedNodeId}
          onSelectNode={setSelectedNodeId}
          heightClass="h-[100dvh]"
          bare
        />
      </div>

      {/* Mobile Compact List Exploration Mode */}
      {mobileMode === 'list' && (
        <div className="sm:hidden w-full h-full overflow-y-auto pt-24 pb-28 px-4 space-y-2.5">
          {allSpecies.map((sp) => {
            const count = getInteractionsForSpecies(sp.id).length;
            return (
              <button
                key={sp.id}
                type="button"
                onClick={() => setSelectedNodeId(sp.id)}
                className="w-full p-3 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] flex items-center justify-between gap-3 text-left"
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
                <span className="font-mono-tech text-[10px] px-2.5 py-1 rounded-full bg-[var(--bg-subtle)] text-[var(--ink-primary)] shrink-0">
                  {count} links
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Top-Left Floating Laboratory Bar & Collapsible Filters */}
      <div className="absolute top-4 left-4 right-4 sm:right-auto z-20 flex flex-col gap-2 pointer-events-none max-w-2xl">
        <div className="pointer-events-auto inline-flex flex-wrap items-center gap-2 bg-[var(--bg-glass)] backdrop-blur-xl border border-[var(--border-hairline)] rounded-full px-3.5 py-1.5 shadow-sm">
          <div className="flex items-center gap-2 pr-2 border-r border-[var(--border-hairline)]">
            <Compass className="w-4 h-4 text-[#EF865D]" />
            <span className="font-editorial text-base font-medium text-[var(--ink-primary)]">
              Ecology Lab
            </span>
            <span className="hidden md:inline font-mono-tech text-[10px] text-[var(--ink-muted)]">
              {allSpecies.length}t &bull; {filteredInteractions.length}e
            </span>
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-[var(--ink-muted)] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={nodeSearch}
              onChange={(e) => handleNodeSearchChange(e.target.value)}
              placeholder="Locate…"
              className="w-24 sm:w-36 pl-7 pr-2.5 py-1 rounded-full bg-[var(--bg-surface)]/90 border border-[var(--border-hairline)] text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent-forest)]"
            />
          </div>

          <button
            type="button"
            onClick={handleSurpriseMe}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full btn-primary text-xs"
          >
            <Shuffle className="w-3 h-3" />
            <span className="hidden sm:inline">Surprise Me</span>
          </button>

          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            className={`p-1.5 rounded-full transition-colors ${
              showFilters ? 'btn-secondary' : 'btn-tertiary'
            }`}
            title="Toggle interaction filters"
          >
            <Filter className="w-3.5 h-3.5" />
          </button>

          {/* Mobile Graph/List Switcher */}
          <button
            type="button"
            onClick={() => setMobileMode((m) => (m === 'graph' ? 'list' : 'graph'))}
            className="sm:hidden inline-flex items-center gap-1 px-2.5 py-1 rounded-full btn-secondary text-[11px]"
          >
            {mobileMode === 'graph' ? <List className="w-3 h-3" /> : <Network className="w-3 h-3" />}
            {mobileMode === 'graph' ? 'Index' : 'Graph'}
          </button>
        </div>

        {/* Collapsible Filter Chips */}
        {showFilters && (
          <div className="pointer-events-auto flex flex-wrap gap-1.5">
            {FILTER_OPTIONS.map((opt) => {
              const active = typeFilter === opt.value;
              const dotColor =
                opt.value !== 'all' ? INTERACTION_LABELS[opt.value].hex : undefined;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setTypeFilter(opt.value)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] backdrop-blur-xl transition-colors ${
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
      </div>

      {/* Contextual Slide-In Specimen Drawer (Right on Desktop/Tablet, Bottom Sheet on Mobile) */}
      {selectedSpecies && (
        <div className="absolute left-3 right-3 sm:left-auto sm:right-4 bottom-20 sm:bottom-24 sm:top-16 z-20 sm:w-[340px] max-h-[55vh] sm:max-h-none overflow-y-auto no-scrollbar">
          <NodeInspector
            species={selectedSpecies}
            onSelectSpecies={(id) => setSelectedNodeId(id)}
            onClose={() => setSelectedNodeId(null)}
          />
        </div>
      )}
    </div>
  );
}
