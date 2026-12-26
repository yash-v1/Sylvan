import { Link } from 'react-router-dom';
import { ArrowUpRight, ExternalLink, FlaskConical, Network, X } from 'lucide-react';
import { getInteractionsForSpecies, INTERACTION_LABELS } from '../../lib/data';
import type { Species } from '../../types/botanica';
import { SpeciesAvatar } from '../species/SpeciesAvatar';

interface NodeInspectorProps {
  species: Species;
  onSelectSpecies: (speciesId: string) => void;
  onClose: () => void;
}

export function NodeInspector({ species, onSelectSpecies, onClose }: NodeInspectorProps) {
  const connections = getInteractionsForSpecies(species.id);

  return (
    <div className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--border-hairline)] shadow-[var(--shadow-float)] p-5 space-y-4">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-3 min-w-0">
          <SpeciesAvatar src={species.image_url} alt={species.common_name} size="lg" />
          <div className="min-w-0">
            <span className="inline-block font-mono-tech text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-md bg-[var(--bg-elevated)] text-[var(--accent-primary)] mb-1">
              {species.organism_group}
            </span>
            <h2 className="font-editorial text-2xl font-medium text-[var(--ink-primary)] leading-tight truncate">
              {species.common_name}
            </h2>
            <p className="text-xs italic text-[var(--ink-secondary)] truncate">
              {species.scientific_name}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg btn-tertiary shrink-0"
          aria-label="Close inspector"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {species.ecological_role && (
        <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
          {species.ecological_role}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <Link
          to={`/species/${species.slug}`}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg btn-primary text-xs"
        >
          Open Dossier
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
        <Link
          to={`/what-if?species=${species.slug}`}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg btn-secondary text-xs"
        >
          <FlaskConical className="w-3.5 h-3.5 text-[var(--accent-secondary)]" />
          What If?
        </Link>
      </div>

      <div className="pt-3 border-t border-[var(--border-hairline)]">
        <h3 className="font-mono-tech text-[10px] uppercase tracking-widest text-[var(--ink-muted)] flex items-center gap-1.5 mb-2.5">
          <Network className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
          Documented Links ({connections.length})
        </h3>

        {connections.length === 0 ? (
          <p className="text-xs text-[var(--ink-secondary)]">
            No interactions in this filtered view.
          </p>
        ) : (
          <ul className="space-y-2 max-h-[240px] overflow-y-auto pr-1">
            {connections.map(({ interaction, otherSpecies }) => {
              const meta = INTERACTION_LABELS[interaction.interaction_type];
              return (
                <li
                  key={interaction.id}
                  className="p-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    {otherSpecies ? (
                      <button
                        type="button"
                        onClick={() => onSelectSpecies(otherSpecies.id)}
                        className="text-xs font-semibold text-[var(--ink-primary)] hover:text-[var(--accent-primary)] hover:underline text-left truncate block max-w-full"
                      >
                        {otherSpecies.common_name}
                      </button>
                    ) : (
                      <span className="text-xs font-semibold text-[var(--ink-primary)] truncate block">
                        {interaction.target_organism_name}
                      </span>
                    )}
                    <span
                      className={`inline-block mt-1 text-[10px] font-medium px-2 py-0.5 rounded-md border ${meta.colorClass}`}
                    >
                      {meta.label}
                    </span>
                  </div>

                  <a
                    href={interaction.source_url}
                    target="_blank"
                    rel="noreferrer"
                    title="View GloBI evidence"
                    className="p-1.5 rounded-lg btn-tertiary shrink-0"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
