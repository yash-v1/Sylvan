import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, MapPin, Sprout } from 'lucide-react';
import {
  getInteractionsForSpecies,
  searchSpecies,
} from '../lib/data';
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
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-[#DCE5DC] p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EEF3EE] text-[#1B3B2B] text-xs font-medium mb-2.5">
              <Sprout className="w-3.5 h-3.5" />
              Species Profiles ({results.length})
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#14281D]">
              Botanical &amp; Ecological Profiles
            </h1>
            <p className="text-sm text-[#5E7E67] mt-1">
              {initialQuery
                ? `Filtered by "${initialQuery}". `
                : 'Select any organism to view its taxonomy, habitat, and documented relationships.'}
              {initialQuery && (
                <button
                  type="button"
                  onClick={() => setParams({})}
                  className="text-[#1B3B2B] underline font-medium ml-1"
                >
                  Clear search
                </button>
              )}
            </p>
          </div>
        </div>

        {/* Group filter pills */}
        <div className="flex flex-wrap gap-2 mt-5 pt-4 border-t border-[#EEF3EE]">
          {GROUPS.map((group) => (
            <button
              key={group}
              type="button"
              onClick={() => setSelectedGroup(group)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                selectedGroup === group
                  ? 'bg-[#1B3B2B] text-white'
                  : 'bg-[#EEF3EE] text-[#395243] hover:bg-[#DCE5DC]'
              }`}
            >
              {group}
            </button>
          ))}
        </div>
      </div>

      {results.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#DCE5DC] p-10 text-center">
          <p className="text-sm font-medium text-[#14281D]">
            No species matched your search.
          </p>
          <p className="text-xs text-[#5E7E67] mt-1">
            Try searching by common name (e.g. Sunflower), scientific name (e.g. Quercus robur), or habitat.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {results.map((sp) => {
            const connections = getInteractionsForSpecies(sp.id).length;
            return (
              <Link
                key={sp.id}
                to={`/species/${sp.slug}`}
                className="group bg-white rounded-2xl border border-[#DCE5DC] overflow-hidden hover:border-[#5E7E67] hover:shadow-sm transition-all flex flex-col"
              >
                <div className="p-5 flex items-start gap-4">
                  <SpeciesAvatar
                    src={sp.image_url}
                    alt={sp.common_name}
                    size="lg"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="inline-block text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#EEF3EE] text-[#1B3B2B] mb-1.5">
                      {sp.organism_group}
                    </span>
                    <h2 className="text-base font-semibold text-[#14281D] truncate group-hover:text-[#254F3A]">
                      {sp.common_name}
                    </h2>
                    <p className="text-xs italic text-[#5E7E67] truncate">
                      {sp.scientific_name}
                    </p>
                  </div>
                </div>

                <div className="px-5 pb-4 flex-1">
                  <p className="text-xs text-[#395243] line-clamp-2 leading-relaxed">
                    {sp.ecological_role || sp.description || 'Documented member of the BOTANICA ecological network.'}
                  </p>
                </div>

                <div className="px-5 py-3 bg-[#F7F6F2]/70 border-t border-[#EEF3EE] flex items-center justify-between text-xs text-[#5E7E67]">
                  <span className="inline-flex items-center gap-1 truncate max-w-[65%]">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{sp.habitat || 'Various habitats'}</span>
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-[#1B3B2B]">
                    {connections} {connections === 1 ? 'link' : 'links'}
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
