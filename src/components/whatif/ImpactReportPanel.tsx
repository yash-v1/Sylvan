import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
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
  const [showDetails, setShowDetails] = useState(false);

  if (!result) {
    return (
      <div className="lg:pl-8 lg:border-l lg:border-[var(--border-hairline)] space-y-6 py-2">
        <div className="w-10 h-10 rounded-full bg-[var(--accent-secondary)]/15 text-[var(--accent-secondary)] flex items-center justify-center">
          <FlaskConical className="w-5 h-5" />
        </div>

        {selectedSpecies ? (
          <>
            <div className="flex items-center gap-3.5">
              <SpeciesAvatar
                src={selectedSpecies.image_url}
                alt={selectedSpecies.common_name}
                size="md"
              />
              <div className="min-w-0">
                <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[var(--accent-secondary)] block">
                  Ready to Simulate
                </span>
                <h2 className="font-editorial text-3xl font-medium text-[var(--ink-primary)] truncate">
                  {selectedSpecies.common_name}
                </h2>
                <p className="text-xs italic text-[var(--ink-secondary)] truncate">
                  {selectedSpecies.scientific_name}
                </p>
              </div>
            </div>
            <p className="text-sm text-[var(--ink-secondary)] leading-relaxed">
              Clones the ecological network, removes{' '}
              <strong className="text-[var(--ink-primary)]">{selectedSpecies.common_name}</strong>, and identifies directly affected GloBI relationships.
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
            <h2 className="font-editorial text-3xl font-medium text-[var(--ink-primary)]">
              Select an Organism
            </h2>
            <p className="text-sm text-[var(--ink-secondary)] mt-2 leading-relaxed">
              Click any node in the graph or choose a species above to simulate its removal.
            </p>
          </div>
        )}

        <div className="pt-4 border-t border-[var(--border-hairline)] flex items-start gap-2.5">
          <Info className="w-4 h-4 text-[var(--ink-secondary)] shrink-0 mt-0.5" />
          <p className="text-[11px] text-[var(--ink-secondary)] leading-relaxed">
            Graph-based exploration only. Does not predict real-world extinction cascades.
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
    <div className="lg:pl-8 lg:border-l lg:border-[var(--border-hairline)] space-y-6 py-2">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <SpeciesAvatar
            src={result.removedSpecies.image_url}
            alt={result.removedSpecies.common_name}
            size="md"
          />
          <div className="min-w-0">
            <span className="inline-block font-mono-tech text-[10px] uppercase tracking-wider text-[var(--accent-secondary)] mb-0.5">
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

      {/* Primary Metrics */}
      <div className="grid grid-cols-2 gap-4 py-4 border-y border-[var(--border-hairline)]">
        <div>
          <span className="font-editorial text-4xl font-medium text-[var(--ink-primary)] block">
            {result.affectedInteractions.length}
          </span>
          <span className="text-[11px] text-[var(--ink-secondary)]">
            Relationships affected
          </span>
        </div>
        <div>
          <span className="font-editorial text-4xl font-medium text-[var(--ink-primary)] block">
            {result.affectedOrganisms.length}
          </span>
          <span className="text-[11px] text-[var(--ink-secondary)]">
            Organisms affected
          </span>
        </div>
      </div>

      {/* Directly Affected Organisms */}
      <div>
        <h3 className="font-mono-tech text-[10px] uppercase tracking-widest text-[var(--ink-secondary)] mb-2">
          Potentially Affected Organisms
        </h3>
        {result.affectedInteractions.length === 0 ? (
          <p className="text-xs text-[var(--ink-secondary)]">
            No documented interactions in this network subset.
          </p>
        ) : (
          <ul className="divide-y divide-[var(--border-hairline)] max-h-[220px] overflow-y-auto pr-1">
            {result.affectedInteractions.map((edge) => {
              const meta = INTERACTION_LABELS[edge.interaction_type];
              const other = result.affectedOrganisms.find(
                (o) => o.id === edge.source_species_id || o.id === edge.target_species_id
              );
              return (
                <li
                  key={edge.id}
                  className="py-2.5 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    {other ? (
                      <Link
                        to={`/species/${other.slug}`}
                        className="text-xs font-semibold text-[var(--ink-primary)] hover:text-[var(--accent-primary)] hover:underline truncate block"
                      >
                        {other.common_name}
                      </Link>
                    ) : (
                      <span className="text-xs font-semibold text-[var(--ink-primary)] truncate block">
                        {edge.target_organism_name}
                      </span>
                    )}
                    <span className="text-[11px] text-[var(--ink-secondary)]">
                      {meta.label}
                    </span>
                  </div>
                  <a
                    href={edge.source_url}
                    target="_blank"
                    rel="noreferrer"
                    className="p-1.5 rounded-full btn-tertiary shrink-0"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Progressive Disclosure: Connectivity & Breakdown */}
      <div className="pt-2 border-t border-[var(--border-hairline)]">
        <button
          type="button"
          onClick={() => setShowDetails((v) => !v)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--accent-primary)] hover:underline"
        >
          {showDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          {showDetails ? 'Hide network breakdown' : 'View connectivity & type breakdown'}
        </button>

        {showDetails && (
          <div className="mt-4 space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-wider text-[var(--accent-primary)]">
                <GitBranch className="w-3.5 h-3.5" />
                Network Connectivity
              </div>
              <p className="text-xs text-[var(--ink-primary)] leading-relaxed">
                {componentDelta > 0
                  ? `Splits remaining graph into ${result.remainingComponents} components (up from ${result.baselineComponents}).`
                  : `Remaining network stays in ${result.remainingComponents} connected ${result.remainingComponents === 1 ? 'component' : 'components'}.`}
              </p>
              {result.newlyIsolatedSpecies.length > 0 && (
                <p className="text-[11px] text-[var(--ink-secondary)]">
                  <strong>Newly isolated:</strong>{' '}
                  {result.newlyIsolatedSpecies.map((s) => s.common_name).join(', ')}
                </p>
              )}
            </div>

            {activeTypes.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {activeTypes.map(([type, count]) => {
                  const meta = INTERACTION_LABELS[type];
                  return (
                    <span
                      key={type}
                      className={`inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${meta.colorClass}`}
                    >
                      {meta.label}: {count}
                    </span>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="pt-3 border-t border-[var(--border-hairline)] flex items-start gap-2">
        <AlertTriangle className="w-4 h-4 text-[var(--accent-secondary)] shrink-0 mt-0.5" />
        <p className="text-[11px] text-[var(--ink-secondary)] leading-relaxed">
          Reflects documented graph connections only—not a prediction of real-world extinction cascades.
        </p>
      </div>
    </div>
  );
}
