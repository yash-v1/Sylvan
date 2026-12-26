import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Check, MessageSquare, Users } from 'lucide-react';
import { getAllCommunities, getSpeciesBySlug } from '../lib/data';
import {
  loadJoinedCommunities,
  loadPosts,
  toggleCommunityMembership,
} from '../lib/socialStore';
import { SpeciesAvatar } from '../components/species/SpeciesAvatar';

export function CommunitiesPage() {
  const communities = getAllCommunities();
  const posts = loadPosts();
  const [joinedIds, setJoinedIds] = useState<Set<string>>(() =>
    loadJoinedCommunities()
  );

  function handleToggleJoin(communityId: string) {
    setJoinedIds(toggleCommunityMembership(communityId));
  }

  return (
    <div className="space-y-10 pt-14">
      <header className="max-w-[1320px] mx-auto px-5 sm:px-10 pb-6 border-b border-[var(--border-hairline)] flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-widest text-[#EF865D] mb-1.5">
            <Users className="w-3.5 h-3.5" />
            Ecosystems &amp; Biomes
          </span>
          <h1 className="font-editorial text-4xl sm:text-6xl font-medium tracking-tight text-[var(--ink-primary)]">
            Habitat Chapters
          </h1>
        </div>
        <p className="text-sm text-[var(--ink-secondary)] max-w-md leading-relaxed">
          Explore six living biomes connecting plants, pollinators, and documented regional ecological knowledge.
        </p>
      </header>

      {/* Stacked Full-Bleed Biome Chapters (alternating left/right editorial overlays) */}
      <div className="max-w-[1320px] mx-auto px-5 sm:px-10 space-y-6">
        {communities.map((community, idx) => {
          const isJoined = joinedIds.has(community.id);
          const memberCount = (community.member_count ?? 0) + (isJoined ? 1 : 0);
          const speciesIdSet = new Set(community.species_ids ?? []);
          const activityCount = posts.filter(
            (p) => p.community_id === community.id || speciesIdSet.has(p.species_id)
          ).length;

          const previewSpecies = (community.species_ids ?? [])
            .slice(0, 5)
            .map((id) => getSpeciesBySlug(id))
            .filter((s): s is NonNullable<typeof s> => Boolean(s));
          const heroImage = previewSpecies.find((s) => s.image_url)?.image_url ?? null;
          const alignRight = idx % 2 === 1;

          return (
            <section
              key={community.id}
              className="relative min-h-[260px] sm:min-h-[310px] rounded-3xl overflow-hidden border border-[var(--border-hairline)] bg-[#122D25] flex items-end group"
            >
              {heroImage && (
                <img
                  src={heroImage}
                  alt={community.name}
                  className="absolute inset-0 w-full h-full object-cover opacity-70 group-hover:scale-[1.02] transition-transform duration-700"
                  loading="lazy"
                />
              )}
              <div
                className={`absolute inset-0 ${
                  alignRight
                    ? 'bg-gradient-to-l from-[#0A1713]/92 via-[#0A1713]/55 to-black/20'
                    : 'bg-gradient-to-r from-[#0A1713]/92 via-[#0A1713]/55 to-black/20'
                }`}
              />

              <div
                className={`relative z-10 w-full p-6 sm:p-10 flex flex-col ${
                  alignRight ? 'md:items-end md:text-right' : 'md:items-start'
                } justify-end gap-4`}
              >
                <div className="max-w-xl space-y-2.5">
                  <div
                    className={`flex flex-wrap items-center gap-2 font-mono-tech text-[10px] uppercase tracking-widest text-[#D9F36A] ${
                      alignRight ? 'md:justify-end' : ''
                    }`}
                  >
                    <span>Chapter 0{idx + 1}</span>
                    <span>&bull;</span>
                    <span>{community.species_ids?.length ?? 0} Taxa</span>
                    <span>&bull;</span>
                    <span>{memberCount} Members</span>
                  </div>

                  <h2 className="font-editorial text-3xl sm:text-5xl font-medium text-[#F3EFE5] leading-tight">
                    {community.name}
                  </h2>

                  <p className="text-xs sm:text-sm text-[#A7C8B0] leading-relaxed">
                    {community.description}
                  </p>
                </div>

                <div
                  className={`flex flex-wrap items-center gap-3 pt-1 ${
                    alignRight ? 'md:flex-row-reverse' : ''
                  }`}
                >
                  <Link
                    to={`/communities/${community.slug}`}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#D9F36A] text-[#122D25] text-xs font-semibold hover:opacity-90 transition-opacity"
                  >
                    Enter Biome
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>

                  <button
                    type="button"
                    onClick={() => handleToggleJoin(community.id)}
                    className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold transition-colors ${
                      isJoined
                        ? 'bg-[#EF865D] text-[#122D25]'
                        : 'bg-white/15 backdrop-blur-md border border-white/25 text-white hover:bg-white/25'
                    }`}
                  >
                    {isJoined && <Check className="w-3.5 h-3.5" />}
                    {isJoined ? 'Joined' : 'Join Biome'}
                  </button>

                  <div className="flex items-center gap-2.5 pl-1">
                    <div className="flex -space-x-2">
                      {previewSpecies.slice(0, 4).map((sp) => (
                        <SpeciesAvatar
                          key={sp.id}
                          src={sp.image_url}
                          alt={sp.common_name}
                          size="sm"
                          className="ring-2 ring-[#0A1713]"
                        />
                      ))}
                    </div>
                    <span className="font-mono-tech text-[10px] text-white/75 inline-flex items-center gap-1">
                      <MessageSquare className="w-3 h-3" />
                      {activityCount}
                    </span>
                  </div>
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
