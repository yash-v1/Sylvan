import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, Users } from 'lucide-react';
import { getAllCommunities, getSpeciesBySlug } from '../lib/data';
import {
  loadJoinedCommunities,
  toggleCommunityMembership,
} from '../lib/socialStore';

export function CommunitiesPage() {
  const communities = getAllCommunities();
  const [joinedIds, setJoinedIds] = useState<Set<string>>(() =>
    loadJoinedCommunities()
  );

  function handleToggleJoin(communityId: string) {
    setJoinedIds(toggleCommunityMembership(communityId));
  }

  return (
    <div className="space-y-14">
      <header className="pb-6 border-b border-[var(--border-hairline)] flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-widest text-[var(--accent-secondary)] mb-1.5">
            <Users className="w-3.5 h-3.5" />
            Habitats
          </span>
          <h1 className="font-editorial text-4xl sm:text-5xl font-medium tracking-tight text-[var(--ink-primary)]">
            Biomes &amp; Communities
          </h1>
        </div>
        <p className="text-sm text-[var(--ink-secondary)] max-w-md leading-relaxed">
          Explore six habitat communities connecting plants, pollinators, and ecological stories.
        </p>
      </header>

      <div className="space-y-14">
        {communities.map((community, idx) => {
          const isJoined = joinedIds.has(community.id);
          const previewSpecies = (community.species_ids ?? [])
            .map((id) => getSpeciesBySlug(id))
            .filter((s): s is NonNullable<typeof s> => Boolean(s));
          const heroImage = previewSpecies.find((s) => s.image_url)?.image_url ?? null;
          const reverse = idx % 2 === 1;

          return (
            <section
              key={community.id}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center"
            >
              <Link
                to={`/communities/${community.slug}`}
                className={`lg:col-span-6 relative aspect-[16/10] rounded-2xl overflow-hidden bg-[var(--bg-elevated)] group ${
                  reverse ? 'lg:order-2' : ''
                }`}
              >
                {heroImage && (
                  <img
                    src={heroImage}
                    alt={community.name}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700"
                    loading="lazy"
                  />
                )}
              </Link>

              <div className={`lg:col-span-6 space-y-5 ${reverse ? 'lg:order-1' : ''}`}>
                <div className="space-y-2">
                  <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[var(--accent-primary)] block">
                    0{idx + 1} &bull; {community.species_ids?.length ?? 0} Species
                  </span>
                  <h2 className="font-editorial text-3xl sm:text-4xl font-medium text-[var(--ink-primary)] leading-tight">
                    {community.name}
                  </h2>
                </div>

                <p className="text-sm text-[var(--ink-secondary)] leading-relaxed max-w-lg">
                  {community.description}
                </p>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <Link
                    to={`/communities/${community.slug}`}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full btn-primary text-xs"
                  >
                    Explore Biome
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>

                  <button
                    type="button"
                    onClick={() => handleToggleJoin(community.id)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs transition-colors ${
                      isJoined ? 'btn-primary' : 'btn-secondary'
                    }`}
                  >
                    {isJoined && <Check className="w-3.5 h-3.5" />}
                    {isJoined ? 'Joined' : 'Join'}
                  </button>
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
