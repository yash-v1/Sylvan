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
      <div className="bg-[var(--bg-glass)] backdrop-blur-2xl rounded-3xl border border-[var(--border-hairline)] p-6 space-y-5">
        <div className="w-11 h-11 rounded-2xl bg-[#EF865D]/15 text-[#EF865D] flex items-center justify-center">
          <FlaskConical className="w-5 h-5" />
        </div>

        {selectedSpecies ? (
          <>
            <div className="flex items-center gap-3">
              <SpeciesAvatar
                src={selectedSpecies.image_url}
                alt={selectedSpecies.common_name}
                size="md"
              />
              <div className="min-w-0">
                <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#EF865D] block">
                  Stage 2: Ready
                </span>
                <h2 className="font-editorial text-2xl font-medium text-[var(--ink-primary)] truncate">
                  {selectedSpecies.common_name}
                </h2>
                <p className="text-xs italic text-[var(--ink-secondary)] truncate">
                  {selectedSpecies.scientific_name}
                </p>
              </div>
            </div>
            <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
              This experiment clones the ecological graph, removes{' '}
              <strong className="text-[var(--ink-primary)]">{selectedSpecies.common_name}</strong>, and highlights all documented GloBI relationships directly severed.
            </p>
            <button
              type="button"
              onClick={onRunSimulation}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full btn-primary text-xs"
            >
              <FlaskConical className="w-4 h-4" />
              Run Removal Simulation
            </button>
          </>
        ) : (
          <div>
            <h2 className="font-editorial text-2xl font-medium text-[var(--ink-primary)]">
              Stage 1: Select a Taxon
            </h2>
            <p className="text-xs text-[var(--ink-secondary)] mt-1.5 leading-relaxed">
              Click any node in the network or pick an organism to explore which documented connections are affected if it were removed.
            </p>
          </div>
        )}

        <div className="p-3.5 rounded-2xl bg-[var(--bg-canvas)]/80 border border-[var(--border-hairline)] flex items-start gap-2.5">
          <Info className="w-4 h-4 text-[var(--ink-muted)] shrink-0 mt-0.5" />
          <p className="text-[11px] text-[var(--ink-secondary)] leading-relaxed">
            Graph-based exploration tool only. Visualizes documented GloBI interactions and does not predict population declines or ecosystem collapse.
          </p>
        </div>
      </div>
    );
  }

  const activeTypes = (
    Object.entries(result.affectedTypes) as Array<[InteractionType, number]>
  ).filter(([, count]) => count > 0);

  const componentDelta = result.remainingComponents - result.baselineComponents;

  return (
    <div className="bg-[var(--bg-glass)] backdrop-blur-2xl rounded-3xl border border-[var(--border-hairline)] p-6 space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <SpeciesAvatar
            src={result.removedSpecies.image_url}
            alt={result.removedSpecies.common_name}
            size="md"
          />
          <div className="min-w-0">
            <span className="inline-block font-mono-tech text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#EF865D]/15 text-[#EF865D] border border-[#EF865D]/30 mb-1">
              Removed Node
            </span>
            <h2 className="font-editorial text-2xl font-medium text-[var(--ink-primary)] truncate">
              {result.removedSpecies.common_name}
            </h2>
            <p className="text-xs italic text-[var(--ink-secondary)] truncate">
              {result.removedSpecies.scientific_name}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full btn-secondary text-xs shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]">
          <span className="text-[11px] text-[var(--ink-secondary)] block">
            Documented relationships affected
          </span>
          <span className="font-editorial text-4xl font-medium text-[var(--ink-primary)] mt-1 block">
            {result.affectedInteractions.length}
          </span>
        </div>
        <div className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]">
          <span className="text-[11px] text-[var(--ink-secondary)] block">
            Potentially affected organisms
          </span>
          <span className="font-editorial text-4xl font-medium text-[var(--ink-primary)] mt-1 block">
            {result.affectedOrganisms.length}
          </span>
        </div>
      </div>

      {/* Connectivity */}
      <div className="p-3.5 rounded-2xl bg-[#7665C7]/12 border border-[#7665C7]/30 space-y-1.5">
        <div className="flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-wider text-[#7665C7]">
          <GitBranch className="w-3.5 h-3.5" />
          Network Connectivity
        </div>
        <p className="text-xs text-[var(--ink-primary)] leading-relaxed">
          {componentDelta > 0 ? (
            <>
              Removing this node splits the remaining graph into{' '}
              <strong>{result.remainingComponents}</strong> disconnected components (up from{' '}
              {result.baselineComponents}).
            </>
          ) : (
            <>
              Remaining network stays in <strong>{result.remainingComponents}</strong>{' '}
              connected {result.remainingComponents === 1 ? 'component' : 'components'}.
            </>
          )}
        </p>
        {result.newlyIsolatedSpecies.length > 0 && (
          <p className="text-[11px] text-[var(--ink-secondary)] pt-1">
            <strong>Newly isolated:</strong>{' '}
            {result.newlyIsolatedSpecies.map((s) => s.common_name).join(', ')}
          </p>
        )}
      </div>

      {activeTypes.length > 0 && (
        <div>
          <h3 className="font-mono-tech text-[10px] uppercase tracking-widest text-[var(--ink-muted)] mb-2">
            Connections Removed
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

      <div>
        <h3 className="font-mono-tech text-[10px] uppercase tracking-widest text-[var(--ink-muted)] mb-2">
          Potentially Affected Organisms
        </h3>
        {result.affectedInteractions.length === 0 ? (
          <p className="text-xs text-[var(--ink-secondary)]">
            No documented interactions in this network subset.
          </p>
        ) : (
          <ul className="space-y-2 max-h-[210px] overflow-y-auto pr-1">
            {result.affectedInteractions.map((edge) => {
              const meta = INTERACTION_LABELS[edge.interaction_type];
              const other = result.affectedOrganisms.find(
                (o) => o.id === edge.source_species_id || o.id === edge.target_species_id
              );
              return (
                <li
                  key={edge.id}
                  className="p-2.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    {other ? (
                      <Link
                        to={`/species/${other.slug}`}
                        className="text-xs font-semibold text-[var(--ink-primary)] hover:underline truncate block"
                      >
                        {other.common_name}
                      </Link>
                    ) : (
                      <span className="text-xs font-semibold text-[var(--ink-primary)] truncate block">
                        {edge.target_organism_name}
                      </span>
                    )}
                    <span className="text-[11px] text-[var(--ink-secondary)]">
                      {meta.label} &bull; {edge.evidence_source}
                    </span>
                  </div>
                  <a
                    href={edge.source_url}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-[var(--ink-primary)] transition-colors shrink-0"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="p-3 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] flex items-start gap-2">
        <AlertTriangle className="w-4 h-4 text-[#EF865D] shrink-0 mt-0.5" />
        <p className="text-[11px] text-[var(--ink-secondary)] leading-relaxed">
          Reflects documented graph connections only—not a prediction of real-world extinction cascades.
        </p>
      </div>
    </div>
  );
}
