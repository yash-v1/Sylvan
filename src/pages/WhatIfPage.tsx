import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { FlaskConical, Play, RotateCcw } from 'lucide-react';
import { getAllInteractions, getAllSpecies, getSpeciesBySlug } from '../lib/data';
import { simulateSpeciesRemoval, type WhatIfSimulationResult } from '../lib/graph';
import { EcologyGraph } from '../components/graph/EcologyGraph';
import { ImpactReportPanel } from '../components/whatif/ImpactReportPanel';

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
    const result = simulateSpeciesRemoval(selectedId, allSpecies, allInteractions);
    setSimResult(result);
  }

  function handleReset() {
    setSimResult(null);
  }

  return (
    <div className="space-y-5">
      {/* Header & Controls */}
      <div className="bg-white rounded-2xl border border-[#DCE5DC] p-5 sm:p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F4EDE4] text-[#8C6239] text-xs font-medium mb-2">
              <FlaskConical className="w-3.5 h-3.5" />
              What If? — Species Removal Simulation
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#14281D]">
              What If This Species Disappeared?
            </h1>
            <p className="text-sm text-[#5E7E67] mt-1">
              Explore which documented ecological relationships and organisms are directly connected to a species.
            </p>
          </div>

          {/* 3-Stage Pill Indicator */}
          <div className="flex items-center gap-1.5 text-xs font-medium shrink-0">
            {[
              { num: 1, label: 'Select' },
              { num: 2, label: 'Simulate' },
              { num: 3, label: 'Impact Report' },
            ].map((step) => (
              <span
                key={step.num}
                className={`px-3 py-1.5 rounded-full transition-colors ${
                  currentStage === step.num
                    ? 'bg-[#1B3B2B] text-white'
                    : currentStage > step.num
                    ? 'bg-[#EEF3EE] text-[#1B3B2B]'
                    : 'bg-[#F7F6F2] text-[#7D9484]'
                }`}
              >
                {step.num}. {step.label}
              </span>
            ))}
          </div>
        </div>

        {/* Species Dropdown + Action Buttons */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-4 border-t border-[#EEF3EE]">
          <select
            aria-label="Select a species to simulate removal"
            value={selectedId ?? ''}
            onChange={(e) => handleSelectSpecies(e.target.value || null)}
            className="flex-1 px-4 py-2.5 rounded-xl bg-[#F7F6F2] border border-[#DCE5DC] text-sm text-[#14281D] focus:outline-none focus:border-[#1B3B2B]"
          >
            <option value="">Choose a species from the network…</option>
            {allSpecies.map((sp) => (
              <option key={sp.id} value={sp.id}>
                {sp.common_name} ({sp.scientific_name})
              </option>
            ))}
          </select>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!selectedId}
              onClick={handleRunSimulation}
              className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#1B3B2B] text-white hover:bg-[#254F3A] disabled:opacity-40 disabled:cursor-not-allowed text-sm font-medium transition-colors"
            >
              <Play className="w-4 h-4" />
              Run Simulation
            </button>

            {simResult && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#EEF3EE] text-[#1B3B2B] hover:bg-[#DCE5DC] text-sm font-medium transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Graph + Impact Report */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        <div className="lg:col-span-2 space-y-2">
          <EcologyGraph
            species={allSpecies}
            interactions={allInteractions}
            selectedNodeId={simResult ? null : selectedId}
            onSelectNode={handleSelectSpecies}
            removedNodeId={simResult?.removedSpecies.id ?? null}
            removedEdgeIds={removedEdgeIds}
          />
          {simResult && (
            <p className="text-xs text-[#5E7E67] px-1">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-red-600 mr-1.5 align-middle" />
              Red node and dashed red edges mark the species and documented relationships removed from this simulation.
            </p>
          )}
        </div>

        <div>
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
