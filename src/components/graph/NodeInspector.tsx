import { Link } from 'react-router-dom';
import { ArrowUpRight, Compass, ExternalLink, FlaskConical, Network } from 'lucide-react';
import { getInteractionsForSpecies, INTERACTION_LABELS } from '../../lib/data';
import type { Species } from '../../types/botanica';
import { SpeciesAvatar } from '../species/SpeciesAvatar';

interface NodeInspectorProps {
  species: Species | null;
  onSelectSpecies: (speciesId: string) => void;
}

export function NodeInspector({ species, onSelectSpecies }: NodeInspectorProps) {
  if (!species) {
    return (
      <div className="bg-white rounded-2xl border border-[#DCE5DC] p-6 flex flex-col items-center justify-center text-center min-h-[320px]">
        <div className="w-11 h-11 rounded-2xl bg-[#EEF3EE] text-[#1B3B2B] flex items-center justify-center mb-3">
          <Compass className="w-5 h-5" />
        </div>
        <h2 className="text-base font-semibold text-[#14281D]">
          Select an Organism
        </h2>
        <p className="text-xs text-[#5E7E67] mt-1 max-w-xs leading-relaxed">
          Click any node in the ecological network to inspect its profile, documented GloBI interactions, and connected species.
        </p>
      </div>
    );
  }

  const connections = getInteractionsForSpecies(species.id);

  return (
    <div className="bg-white rounded-2xl border border-[#DCE5DC] p-5 space-y-5">
      <div className="flex items-start gap-3.5">
        <SpeciesAvatar src={species.image_url} alt={species.common_name} size="lg" />
        <div className="min-w-0 flex-1">
          <span className="inline-block text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#EEF3EE] text-[#1B3B2B] mb-1">
            {species.organism_group}
          </span>
          <h2 className="text-lg font-semibold text-[#14281D] leading-snug">
            {species.common_name}
          </h2>
          <p className="text-xs italic text-[#5E7E67]">{species.scientific_name}</p>
        </div>
      </div>

      {species.ecological_role && (
        <p className="text-xs text-[#395243] leading-relaxed">
          {species.ecological_role}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        <Link
          to={`/species/${species.slug}`}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#1B3B2B] text-white hover:bg-[#254F3A] text-xs font-medium transition-colors"
        >
          Full Profile
          <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
        <Link
          to={`/what-if?species=${species.slug}`}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#F4EDE4] text-[#8C6239] hover:bg-[#eadcc9] text-xs font-medium transition-colors"
        >
          <FlaskConical className="w-3.5 h-3.5" />
          What If?
        </Link>
      </div>

      <div className="pt-4 border-t border-[#EEF3EE]">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#5E7E67] flex items-center gap-1.5">
            <Network className="w-3.5 h-3.5" />
            Connections ({connections.length})
          </h3>
        </div>

        {connections.length === 0 ? (
          <p className="text-xs text-[#5E7E67]">
            No interactions in this filtered view.
          </p>
        ) : (
          <ul className="space-y-2 max-h-[280px] overflow-y-auto pr-1">
            {connections.map(({ interaction, otherSpecies }) => {
              const meta = INTERACTION_LABELS[interaction.interaction_type];
              return (
                <li
                  key={interaction.id}
                  className="p-2.5 rounded-xl bg-[#F7F6F2] border border-[#EEF3EE] flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    {otherSpecies ? (
                      <button
                        type="button"
                        onClick={() => onSelectSpecies(otherSpecies.id)}
                        className="text-xs font-semibold text-[#14281D] hover:text-[#254F3A] hover:underline text-left truncate block max-w-full"
                      >
                        {otherSpecies.common_name}
                      </button>
                    ) : (
                      <span className="text-xs font-semibold text-[#14281D] truncate block">
                        {interaction.target_organism_name}
                      </span>
                    )}
                    <span
                      className={`inline-block mt-1 text-[10px] font-medium px-2 py-0.5 rounded-full border ${meta.colorClass}`}
                    >
                      {meta.label}
                    </span>
                  </div>

                  <a
                    href={interaction.source_url}
                    target="_blank"
                    rel="noreferrer"
                    title="View GloBI evidence"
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
    </div>
  );
}
