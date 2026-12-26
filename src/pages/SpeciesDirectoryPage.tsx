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

  const featured = results.slice(0, 2);
  const catalog = results.slice(2);

  return (
    <div className="space-y-14">
      <header className="pb-6 border-b border-[var(--border-hairline)] flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-widest text-[var(--accent-secondary)] mb-1.5">
            <Sprout className="w-3.5 h-3.5" />
            Natural History Archive ({results.length})
          </span>
          <h1 className="font-editorial text-4xl sm:text-6xl font-medium tracking-tight text-[var(--ink-primary)]">
            Species Dossiers
          </h1>
          {initialQuery && (
            <p className="text-xs text-[var(--ink-secondary)] mt-1">
              Filtered by &ldquo;{initialQuery}&rdquo;.{' '}
              <button
                type="button"
                onClick={() => setParams({})}
                className="underline font-medium text-[var(--accent-primary)]"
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
                selectedGroup === group ? 'btn-primary' : 'btn-tertiary'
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
        <>
          {/* Uneven Featured Specimen Plates (7/5 asymmetric split, zero box) */}
          {featured.length > 0 && (
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              {featured.map((sp, i) => {
                const links = getInteractionsForSpecies(sp.id).length;
                return (
                  <Link
                    key={sp.id}
                    to={`/species/${sp.slug}`}
                    className={`group block space-y-4 ${
                      i === 0 ? 'lg:col-span-7' : 'lg:col-span-5 lg:pt-10'
                    }`}
                  >
                    <div
                      className={`overflow-hidden bg-[var(--bg-elevated)] ${
                        i === 0
                          ? 'h-[320px] sm:h-[380px] rounded-tr-[4rem] rounded-bl-[2.5rem] rounded-tl-xl rounded-br-xl'
                          : 'h-[280px] sm:h-[320px] rounded-tl-[3.5rem] rounded-br-[2.5rem] rounded-tr-xl rounded-bl-xl'
                      }`}
                    >
                      {sp.image_url ? (
                        <img
                          src={sp.image_url}
                          alt={sp.common_name}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <SpeciesAvatar src={null} alt={sp.common_name} size="xl" />
                        </div>
                      )}
                    </div>

                    <div className="flex items-baseline justify-between gap-4">
                      <div>
                        <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[var(--accent-primary)] block mb-1">
                          {sp.organism_group} &bull; {links} links
                        </span>
                        <h2 className="font-editorial text-3xl font-medium text-[var(--ink-primary)] group-hover:text-[var(--accent-primary)] transition-colors">
                          {sp.common_name}
                        </h2>
                        <p className="text-sm italic text-[var(--ink-secondary)]">
                          {sp.scientific_name}
                        </p>
                      </div>
                      <ArrowUpRight className="w-5 h-5 text-[var(--ink-muted)] group-hover:text-[var(--accent-primary)] shrink-0" />
                    </div>
                  </Link>
                );
              })}
            </section>
          )}

          {/* Unboxed Two-Column Natural History Catalog */}
          {catalog.length > 0 && (
            <section className="pt-6 border-t border-[var(--border-hairline)]">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 divide-y divide-[var(--border-hairline)]">
                {catalog.map((sp) => {
                  const links = getInteractionsForSpecies(sp.id).length;
                  return (
                    <Link
                      key={sp.id}
                      to={`/species/${sp.slug}`}
                      className="group py-4 flex items-center justify-between gap-4 hover:pl-2 transition-all"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <SpeciesAvatar src={sp.image_url} alt={sp.common_name} size="md" />
                        <div className="min-w-0">
                          <h3 className="font-editorial text-xl font-medium text-[var(--ink-primary)] group-hover:text-[var(--accent-primary)] truncate">
                            {sp.common_name}
                          </h3>
                          <p className="text-xs italic text-[var(--ink-secondary)] truncate">
                            {sp.scientific_name} &bull; {sp.organism_group}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono-tech text-[11px] text-[var(--ink-muted)] group-hover:text-[var(--accent-primary)] shrink-0">
                        {links} links →
                      </span>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
