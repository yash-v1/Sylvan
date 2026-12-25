import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ExternalLink,
  FlaskConical,
  GitBranch,
  Info,
  RotateCcw,
} from 'lucide-react';
import { INTERACTION_LABELS } from '../../lib/data';
import type { WhatIfSimulationResult } from '../../lib/graph';
import type { InteractionType, Species } from '../../types/botanica';
import { SpeciesAvatar } from '../species/SpeciesAvatar';

interface ImpactReportPanelProps {
  selectedSpecies: Species | null;
  result: WhatIfSimulationResult | null;
  onRunSimulation: () => void;
  onReset: () => void;
}

export function ImpactReportPanel({
  selectedSpecies,
  result,
  onRunSimulation,
  onReset,
}: ImpactReportPanelProps) {
  if (!result) {
    return (
      <div className="bg-white rounded-2xl border border-[#DCE5DC] p-6 space-y-4">
        <div className="w-11 h-11 rounded-2xl bg-[#F4EDE4] text-[#8C6239] flex items-center justify-center">
          <FlaskConical className="w-5 h-5" />
        </div>

        {selectedSpecies ? (
          <>
            <div>
              <span className="text-[11px] font-medium uppercase tracking-wider text-[#5E7E67]">
                Ready to Simulate
              </span>
              <h2 className="text-lg font-semibold text-[#14281D] mt-0.5">
                {selectedSpecies.common_name}
              </h2>
              <p className="text-xs italic text-[#5E7E67]">
                {selectedSpecies.scientific_name}
              </p>
            </div>
            <p className="text-xs text-[#395243] leading-relaxed">
              Running this simulation creates a copy of the ecological network, removes{' '}
              <strong>{selectedSpecies.common_name}</strong>, and calculates which documented GloBI relationships are directly severed.
            </p>
            <button
              type="button"
              onClick={onRunSimulation}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-[#1B3B2B] text-white hover:bg-[#254F3A] text-sm font-medium transition-colors"
            >
              <FlaskConical className="w-4 h-4" />
              Run Removal Simulation
            </button>
          </>
        ) : (
          <>
            <div>
              <h2 className="text-base font-semibold text-[#14281D]">
                Stage 1: Select a Species
              </h2>
              <p className="text-xs text-[#5E7E67] mt-1 leading-relaxed">
                Click any organism on the graph or choose one from the selector above to inspect what documented connections would be affected if it were removed from this network.
              </p>
            </div>
          </>
        )}

        <div className="p-3 rounded-xl bg-[#F7F6F2] border border-[#EEF3EE] flex items-start gap-2.5">
          <Info className="w-4 h-4 text-[#5E7E67] shrink-0 mt-0.5" />
          <p className="text-[11px] text-[#5E7E67] leading-relaxed">
            Graph-based exploration tool only. It visualizes documented interactions in this dataset and does not predict real-world population declines or ecosystem collapse.
          </p>
        </div>
      </div>
    );
  }

  const activeTypes = (Object.entries(result.affectedTypes) as Array<[InteractionType, number]>)
    .filter(([, count]) => count > 0);

  const componentDelta = result.remainingComponents - result.baselineComponents;

  return (
    <div className="bg-white rounded-2xl border border-[#DCE5DC] p-5 space-y-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <SpeciesAvatar
            src={result.removedSpecies.image_url}
            alt={result.removedSpecies.common_name}
            size="md"
          />
          <div className="min-w-0">
            <span className="inline-block text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 mb-1">
              Removed in Simulation
            </span>
            <h2 className="text-base font-semibold text-[#14281D] truncate">
              {result.removedSpecies.common_name}
            </h2>
            <p className="text-xs italic text-[#5E7E67] truncate">
              {result.removedSpecies.scientific_name}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#EEF3EE] text-[#1B3B2B] hover:bg-[#DCE5DC] text-xs font-medium shrink-0 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-3.5 rounded-xl bg-[#F7F6F2] border border-[#EEF3EE]">
          <span className="text-[11px] text-[#5E7E67] block">
            Documented relationships affected
          </span>
          <span className="text-2xl font-semibold text-[#14281D] mt-0.5 block">
            {result.affectedInteractions.length}
          </span>
        </div>
        <div className="p-3.5 rounded-xl bg-[#F7F6F2] border border-[#EEF3EE]">
          <span className="text-[11px] text-[#5E7E67] block">
            Potentially affected organisms
          </span>
          <span className="text-2xl font-semibold text-[#14281D] mt-0.5 block">
            {result.affectedOrganisms.length}
          </span>
        </div>
      </div>

      {/* Network Connectivity Impact */}
      <div className="p-3.5 rounded-xl bg-[#F4EDE4]/70 border border-[#E5D5C0] space-y-1.5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#8C6239]">
          <GitBranch className="w-3.5 h-3.5" />
          Network Connectivity
        </div>
        <p className="text-xs text-[#593D22] leading-relaxed">
          {componentDelta > 0 ? (
            <>
              Removing this node splits the remaining graph into{' '}
              <strong>{result.remainingComponents}</strong> disconnected components (up from{' '}
              {result.baselineComponents}).
            </>
          ) : (
            <>
              Remaining network stays in <strong>{result.remainingComponents}</strong>{' '}
              connected {result.remainingComponents === 1 ? 'component' : 'components'} (no new splits).
            </>
          )}
        </p>
        {result.newlyIsolatedSpecies.length > 0 && (
          <p className="text-[11px] text-[#8C6239] pt-1">
            <strong>Newly isolated in this graph:</strong>{' '}
            {result.newlyIsolatedSpecies.map((s) => s.common_name).join(', ')}
          </p>
        )}
      </div>

      {/* Affected Interaction Types */}
      {activeTypes.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#5E7E67] mb-2">
            Connections Removed from This Simulation
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {activeTypes.map(([type, count]) => {
              const meta = INTERACTION_LABELS[type];
              return (
                <span
                  key={type}
                  className={`inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full border ${meta.colorClass}`}
                >
                  {meta.label}: {count}
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* Potentially Affected Organisms + Source References */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#5E7E67] mb-2">
          Potentially Affected Organisms &amp; Sources
        </h3>
        {result.affectedInteractions.length === 0 ? (
          <p className="text-xs text-[#5E7E67]">
            This species has no documented interactions in the current network subset.
          </p>
        ) : (
          <ul className="space-y-2 max-h-[240px] overflow-y-auto pr-1">
            {result.affectedInteractions.map((edge) => {
              const meta = INTERACTION_LABELS[edge.interaction_type];
              const other = result.affectedOrganisms.find(
                (o) => o.id === edge.source_species_id || o.id === edge.target_species_id
              );
              return (
                <li
                  key={edge.id}
                  className="p-2.5 rounded-xl bg-[#F7F6F2] border border-[#EEF3EE] flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    {other ? (
                      <Link
                        to={`/species/${other.slug}`}
                        className="text-xs font-semibold text-[#14281D] hover:underline truncate block"
                      >
                        {other.common_name}
                      </Link>
                    ) : (
                      <span className="text-xs font-semibold text-[#14281D] truncate block">
                        {edge.target_organism_name}
                      </span>
                    )}
                    <span className="text-[11px] text-[#5E7E67]">
                      {meta.label} &bull; {edge.evidence_source}
                    </span>
                  </div>
                  <a
                    href={edge.source_url}
                    target="_blank"
                    rel="noreferrer"
                    title="View source reference on GloBI"
                    className="p-1.5 rounded-lg text-[#5E7E67] hover:text-[#14281D] hover:bg-white transition-colors shrink-0"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Scientific Caution Note */}
      <div className="p-3 rounded-xl bg-[#F7F6F2] border border-[#EEF3EE] flex items-start gap-2">
        <AlertTriangle className="w-4 h-4 text-[#8C6239] shrink-0 mt-0.5" />
        <p className="text-[11px] text-[#5E7E67] leading-relaxed">
          This simulation reflects documented graph connections only. Real ecosystems involve adaptive foraging, seasonal shifts, and unrecorded species not represented here.
        </p>
      </div>
    </div>
  );
}
