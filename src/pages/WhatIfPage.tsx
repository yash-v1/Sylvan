import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FlaskConical, Play, RotateCcw } from 'lucide-react';
import {
  getAllInteractions,
  getAllSpecies,
  getInteractionsForSpecies,
  getSpeciesBySlug,
} from '../lib/data';
import { simulateSpeciesRemoval, type WhatIfSimulationResult } from '../lib/graph';
import { EcologyGraph } from '../components/graph/EcologyGraph';
import { ImpactReportPanel } from '../components/whatif/ImpactReportPanel';
import { SpeciesAvatar } from '../components/species/SpeciesAvatar';

export function WhatIfPage() {
  const [params] = useSearchParams();
  const initialSlug = params.get('species');

  const allSpecies = useMemo(() => getAllSpecies(), []);
  const allInteractions = useMemo(() => getAllInteractions(), []);

  const [selectedId, setSelectedId] = useState<string | null>(() =>
    initialSlug ? getSpeciesBySlug(initialSlug)?.id ?? null : null
  );
  const [simResult, setSimResult] = useState<WhatIfSimulationResult | null>(null);

  const selectedSpecies = useMemo(
    () => (selectedId ? getSpeciesBySlug(selectedId) ?? null : null),
    [selectedId]
  );

  const selectedConnectionCount = useMemo(
    () => (selectedId ? getInteractionsForSpecies(selectedId).length : 0),
    [selectedId]
  );

  const removedEdgeIds = useMemo(() => {
    if (!simResult) return undefined;
    return new Set(simResult.affectedInteractions.map((e) => e.id));
  }, [simResult]);

  const currentStage = simResult ? 3 : selectedSpecies ? 2 : 1;

  function handleSelectSpecies(id: string | null) {
    setSelectedId(id);
    setSimResult(null);
  }

  function handleRunSimulation() {
    if (!selectedId) return;
    setSimResult(simulateSpeciesRemoval(selectedId, allSpecies, allInteractions));
  }

  function handleReset() {
    setSimResult(null);
  }

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-8 pt-16 space-y-6">
      {/* Cinematic Experiment Top Bar */}
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-[var(--border-hairline)]">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-widest text-[#EF865D] mb-1">
            <FlaskConical className="w-3.5 h-3.5" />
            Ecological Experiment
          </span>
          <h1 className="font-editorial text-4xl sm:text-5xl font-medium tracking-tight text-[var(--ink-primary)]">
            What If It Vanished?
          </h1>
        </div>

        <div className="flex items-center gap-1.5 font-mono-tech text-[11px] shrink-0">
          {[
            { num: 1, label: 'Select' },
            { num: 2, label: 'Simulate' },
            { num: 3, label: 'Discover' },
          ].map((step) => (
            <span
              key={step.num}
              className={`px-3.5 py-1.5 rounded-full transition-colors ${
                currentStage === step.num
                  ? 'bg-[#122D25] text-[#D9F36A]'
                  : currentStage > step.num
                  ? 'bg-[#A7C8B0]/30 text-[var(--ink-primary)]'
                  : 'bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--ink-muted)]'
              }`}
            >
              {step.num}. {step.label}
            </span>
          ))}
        </div>
      </header>

      {/* Split-Screen Experiment Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-4">
          {/* Selector Strip */}
          <div className="bg-[var(--bg-surface)] rounded-full border border-[var(--border-hairline)] p-2 pl-3 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <div className="flex items-center gap-2.5 flex-1 min-w-0">
              <SpeciesAvatar
                src={selectedSpecies?.image_url ?? null}
                alt={selectedSpecies?.common_name ?? 'Select organism'}
                size="sm"
              />
              <select
                aria-label="Select a species to simulate removal"
                value={selectedId ?? ''}
                onChange={(e) => handleSelectSpecies(e.target.value || null)}
                className="flex-1 bg-transparent text-xs sm:text-sm text-[var(--ink-primary)] focus:outline-none truncate"
              >
                <option value="" className="bg-[var(--bg-surface)]">
                  Choose an organism from the network…
                </option>
                {allSpecies.map((sp) => (
                  <option key={sp.id} value={sp.id} className="bg-[var(--bg-surface)]">
                    {sp.common_name} ({sp.scientific_name})
                  </option>
                ))}
              </select>
              {selectedSpecies && (
                <span className="hidden md:inline font-mono-tech text-[10px] text-[var(--ink-muted)] shrink-0 pr-2">
                  {selectedConnectionCount} links
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                disabled={!selectedId}
                onClick={handleRunSimulation}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full btn-primary text-xs"
              >
                <Play className="w-3.5 h-3.5" />
                Simulate
              </button>
              {simResult && (
                <button
                  type="button"
                  onClick={handleReset}
                  className="p-2 rounded-full btn-secondary"
                  title="Reset simulation"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <EcologyGraph
            species={allSpecies}
            interactions={allInteractions}
            selectedNodeId={simResult ? null : selectedId}
            onSelectNode={handleSelectSpecies}
            removedNodeId={simResult?.removedSpecies.id ?? null}
            removedEdgeIds={removedEdgeIds}
            heightClass="h-[520px] lg:h-[600px]"
          />
        </div>

        <div className="lg:col-span-5">
          <ImpactReportPanel
            selectedSpecies={selectedSpecies}
            result={simResult}
            onRunSimulation={handleRunSimulation}
            onReset={handleReset}
          />
        </div>
      </div>
    </div>
  );
}
