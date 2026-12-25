import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, Sprout, Users } from 'lucide-react';
import { getAllCommunities, getSpeciesBySlug } from '../lib/data';
import {
  loadJoinedCommunities,
  toggleCommunityMembership,
} from '../lib/socialStore';
import { SpeciesAvatar } from '../components/species/SpeciesAvatar';

export function CommunitiesPage() {
  const communities = getAllCommunities();
  const [joinedIds, setJoinedIds] = useState<Set<string>>(() =>
    loadJoinedCommunities()
  );

  function handleToggleJoin(communityId: string) {
    setJoinedIds(toggleCommunityMembership(communityId));
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-[#DCE5DC] p-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EEF3EE] text-[#1B3B2B] text-xs font-medium mb-2.5">
          <Users className="w-3.5 h-3.5" />
          Habitat Communities
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#14281D]">
          Ecosystem Communities
        </h1>
        <p className="text-sm text-[#5E7E67] mt-1">
          Explore habitat-based groups connecting plants, pollinators, and documented ecological knowledge.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {communities.map((community) => {
          const isJoined = joinedIds.has(community.id);
          const memberCount = (community.member_count ?? 0) + (isJoined ? 1 : 0);
          const previewSpecies = (community.species_ids ?? [])
            .slice(0, 4)
            .map((id) => getSpeciesBySlug(id))
            .filter((s): s is NonNullable<typeof s> => Boolean(s));
          const heroImage = previewSpecies.find((s) => s.image_url)?.image_url ?? null;

          return (
            <article
              key={community.id}
              className="bg-white rounded-2xl border border-[#DCE5DC] overflow-hidden flex flex-col hover:border-[#5E7E67] transition-colors"
            >
              {/* Cover Banner */}
              <div className="h-32 bg-gradient-to-br from-[#14281D] via-[#1B3B2B] to-[#345E45] relative overflow-hidden">
                {heroImage && (
                  <img
                    src={heroImage}
                    alt={community.name}
                    className="w-full h-full object-cover opacity-35"
                    loading="lazy"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#14281D]/85 via-[#14281D]/30 to-transparent" />
                <div className="absolute bottom-3 left-5 right-5 flex items-end justify-between gap-2">
                  <h2 className="text-lg font-semibold text-white">
                    {community.name}
                  </h2>
                  <button
                    type="button"
                    onClick={() => handleToggleJoin(community.id)}
                    className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors shrink-0 ${
                      isJoined
                        ? 'bg-white text-[#14281D]'
                        : 'bg-[#1B3B2B]/90 text-white border border-white/30 hover:bg-[#254F3A]'
                    }`}
                  >
                    {isJoined && <Check className="w-3.5 h-3.5" />}
                    {isJoined ? 'Joined' : 'Join'}
                  </button>
                </div>
              </div>

              {/* Body */}
              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <p className="text-xs text-[#395243] leading-relaxed">
                  {community.description}
                </p>

                <div className="flex items-center justify-between pt-3 border-t border-[#EEF3EE]">
                  <div className="flex items-center gap-2">
                    <div className="flex -space-x-2">
                      {previewSpecies.map((sp) => (
                        <SpeciesAvatar
                          key={sp.id}
                          src={sp.image_url}
                          alt={sp.common_name}
                          size="sm"
                          className="ring-2 ring-white"
                        />
                      ))}
                    </div>
                    <span className="text-[11px] text-[#5E7E67] inline-flex items-center gap-1">
                      <Sprout className="w-3 h-3" />
                      {community.species_ids?.length ?? 0} species &bull; {memberCount} members
                    </span>
                  </div>

                  <Link
                    to={`/communities/${community.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B3B2B] hover:underline"
                  >
                    Open
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
