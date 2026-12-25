import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Sprout, Users } from 'lucide-react';
import { getAllCommunities, getSpeciesBySlug } from '../lib/data';
import {
  loadJoinedCommunities,
  loadPosts,
  toggleCommunityMembership,
  toggleLike,
} from '../lib/socialStore';
import { SpeciesAvatar } from '../components/species/SpeciesAvatar';
import { PostCard } from '../components/feed/PostCard';
import type { Post } from '../types/botanica';

export function CommunityDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const community = getAllCommunities().find((c) => c.slug === slug);

  const [joinedIds, setJoinedIds] = useState<Set<string>>(() =>
    loadJoinedCommunities()
  );
  const [posts, setPosts] = useState<Post[]>(() => loadPosts());

  if (!community) {
    return (
      <div className="bg-white rounded-2xl border border-[#DCE5DC] p-10 text-center space-y-3">
        <h1 className="text-xl font-semibold text-[#14281D]">
          Community Not Found
        </h1>
        <Link
          to="/communities"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1B3B2B] text-white text-sm font-medium"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Communities
        </Link>
      </div>
    );
  }

  const isJoined = joinedIds.has(community.id);
  const memberCount = (community.member_count ?? 0) + (isJoined ? 1 : 0);

  const memberSpecies = (community.species_ids ?? [])
    .map((id) => getSpeciesBySlug(id))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  const speciesIdSet = new Set(community.species_ids ?? []);
  const communityPosts = posts.filter(
    (p) => p.community_id === community.id || speciesIdSet.has(p.species_id)
  );

  function handleToggleLike(postId: string) {
    toggleLike(postId);
    setPosts(loadPosts());
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/communities"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5E7E67] hover:text-[#14281D]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          All Communities
        </Link>
      </div>

      {/* Community Header */}
      <section className="bg-white rounded-2xl border border-[#DCE5DC] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EEF3EE] text-[#1B3B2B] text-xs font-medium mb-2">
              <Users className="w-3.5 h-3.5" />
              {memberCount} members &bull; {memberSpecies.length} species
            </div>
            <h1 className="text-2xl font-semibold tracking-tight text-[#14281D]">
              {community.name}
            </h1>
            <p className="text-sm text-[#5E7E67] mt-1 max-w-2xl">
              {community.description}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setJoinedIds(toggleCommunityMembership(community.id))}
            className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-sm font-medium transition-colors shrink-0 ${
              isJoined
                ? 'bg-[#EEF3EE] text-[#1B3B2B] border border-[#DCE5DC]'
                : 'bg-[#1B3B2B] text-white hover:bg-[#254F3A]'
            }`}
          >
            {isJoined && <Check className="w-4 h-4" />}
            {isJoined ? 'Joined Community' : 'Join Community'}
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Community Posts */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-[#5E7E67]">
            Community Activity ({communityPosts.length})
          </h2>
          {communityPosts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#DCE5DC] p-8 text-center text-xs text-[#5E7E67]">
              No posts in this community yet.
            </div>
          ) : (
            communityPosts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onToggleLike={handleToggleLike}
              />
            ))
          )}
        </div>

        {/* Member Species Sidebar */}
        <aside className="bg-white rounded-2xl border border-[#DCE5DC] p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Sprout className="w-4 h-4 text-[#1B3B2B]" />
            <h2 className="text-sm font-semibold text-[#14281D]">
              Species in This Habitat
            </h2>
          </div>
          <ul className="space-y-2.5">
            {memberSpecies.map((sp) => (
              <li key={sp.id}>
                <Link
                  to={`/species/${sp.slug}`}
                  className="flex items-center gap-3 p-2 rounded-xl hover:bg-[#F7F6F2] transition-colors group"
                >
                  <SpeciesAvatar src={sp.image_url} alt={sp.common_name} size="sm" />
                  <div className="min-w-0">
                    <span className="text-xs font-semibold text-[#14281D] group-hover:underline truncate block">
                      {sp.common_name}
                    </span>
                    <span className="text-[11px] italic text-[#5E7E67] truncate block">
                      {sp.scientific_name}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </div>
  );
}
