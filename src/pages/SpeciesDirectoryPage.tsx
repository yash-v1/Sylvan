import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowUpRight, Sprout } from 'lucide-react';
import { getInteractionsForSpecies, searchSpecies } from '../lib/data';
import { SpeciesAvatar } from '../components/species/SpeciesAvatar';

const GROUPS = [
  'All',
  'Flowering Plant',
  'Tree',
  'Pollinator',
  'Bird',
  'Mammal',
  'Fungus',
];

export function SpeciesDirectoryPage() {
  const [params, setParams] = useSearchParams();
  const initialQuery = params.get('q') ?? '';
  const [selectedGroup, setSelectedGroup] = useState('All');

  const results = useMemo(
    () => searchSpecies(initialQuery, selectedGroup),
    [initialQuery, selectedGroup]
  );

  return (
    <div className="max-w-[1320px] mx-auto px-5 sm:px-10 pt-16 space-y-8">
      <header className="pb-5 border-b border-[var(--border-hairline)] flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-widest text-[#EF865D] mb-1.5">
            <Sprout className="w-3.5 h-3.5" />
            Botanical Plates ({results.length})
          </span>
          <h1 className="font-editorial text-4xl sm:text-5xl font-medium tracking-tight text-[var(--ink-primary)]">
            Species Dossiers
          </h1>
          {initialQuery && (
            <p className="text-xs text-[var(--ink-secondary)] mt-1">
              Filtered by &ldquo;{initialQuery}&rdquo;.{' '}
              <button
                type="button"
                onClick={() => setParams({})}
                className="underline font-medium text-[var(--ink-primary)]"
              >
                Clear
              </button>
            </p>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {GROUPS.map((group) => (
            <button
              key={group}
              type="button"
              onClick={() => setSelectedGroup(group)}
              className={`px-3.5 py-1.5 rounded-full text-xs transition-colors ${
                selectedGroup === group
                  ? 'btn-primary'
                  : 'btn-secondary'
              }`}
            >
              {group}
            </button>
          ))}
        </div>
      </header>

      {results.length === 0 ? (
        <div className="py-16 text-center space-y-2">
          <p className="font-editorial text-2xl text-[var(--ink-primary)]">
            No matching specimens
          </p>
          <p className="text-xs text-[var(--ink-secondary)]">
            Try searching by common name, Latin binomial, or habitat.
          </p>
        </div>
      ) : (
        /* Tall Image-First Botanical Plates */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {results.map((sp) => {
            const connections = getInteractionsForSpecies(sp.id).length;
            return (
              <Link
                key={sp.id}
                to={`/species/${sp.slug}`}
                className="group relative h-80 rounded-3xl overflow-hidden border border-[var(--border-hairline)] bg-[#122D25] flex flex-col justify-end"
              >
                {sp.image_url ? (
                  <img
                    src={sp.image_url}
                    alt={sp.common_name}
                    className="absolute inset-0 w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-700"
                    loading="lazy"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <SpeciesAvatar src={null} alt={sp.common_name} size="xl" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A1713] via-[#0A1713]/35 to-transparent" />

                <div className="relative z-10 p-5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#D9F36A]">
                      {sp.organism_group}
                    </span>
                    <span className="font-mono-tech text-[10px] text-white/80 inline-flex items-center gap-0.5">
                      {connections} links
                      <ArrowUpRight className="w-3 h-3" />
                    </span>
                  </div>
                  <h2 className="font-editorial text-2xl font-medium text-[#F3EFE5] leading-tight group-hover:underline">
                    {sp.common_name}
                  </h2>
                  <p className="text-xs italic text-[#A7C8B0] truncate">
                    {sp.scientific_name}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
