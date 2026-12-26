import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, Sprout, Users } from 'lucide-react';
import { getAllCommunities, getSpeciesBySlug } from '../lib/data';
import {
  loadBookmarks,
  loadJoinedCommunities,
  loadPosts,
  toggleBookmark,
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
  const [bookmarks, setBookmarks] = useState<Set<string>>(() => loadBookmarks());

  if (!community) {
    return (
      <div className="max-w-xl mx-auto pt-24 px-5 text-center space-y-3">
        <h1 className="font-editorial text-3xl font-medium text-[var(--ink-primary)]">
          Biome Not Found
        </h1>
        <Link
          to="/communities"
          className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#122D25] text-[#D9F36A] text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Biomes
        </Link>
      </div>
    );
  }

  const isJoined = joinedIds.has(community.id);
  const memberCount = (community.member_count ?? 0) + (isJoined ? 1 : 0);

  const memberSpecies = (community.species_ids ?? [])
    .map((id) => getSpeciesBySlug(id))
    .filter((s): s is NonNullable<typeof s> => Boolean(s));

  const heroImage = memberSpecies.find((s) => s.image_url)?.image_url ?? null;
  const speciesIdSet = new Set(community.species_ids ?? []);
  const communityPosts = posts.filter(
    (p) => p.community_id === community.id || speciesIdSet.has(p.species_id)
  );

  function handleToggleLike(postId: string) {
    toggleLike(postId);
    setPosts(loadPosts());
  }

  function handleToggleBookmark(postId: string) {
    setBookmarks(toggleBookmark(postId));
  }

  return (
    <div className="space-y-10">
      {/* Full-bleed Biome Hero */}
      <section className="relative min-h-[46vh] flex items-end bg-[#122D25] overflow-hidden">
        {heroImage && (
          <img
            src={heroImage}
            alt={community.name}
            className="absolute inset-0 w-full h-full object-cover opacity-70"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A1713] via-[#0A1713]/45 to-black/25" />

        <div className="relative z-10 w-full max-w-[1320px] mx-auto px-5 sm:px-10 pb-10 pt-24 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <Link
              to="/communities"
              className="inline-flex items-center gap-1.5 font-mono-tech text-[10px] uppercase tracking-widest text-[#A7C8B0] hover:text-white"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              All Biomes
            </Link>
            <div className="flex items-center gap-2 font-mono-tech text-[11px] text-[#D9F36A]">
              <Users className="w-3.5 h-3.5" />
              {memberCount} members &bull; {memberSpecies.length} documented taxa
            </div>
            <h1 className="font-editorial text-4xl sm:text-6xl font-medium tracking-tight text-[#F3EFE5]">
              {community.name}
            </h1>
            <p className="text-sm text-[#A7C8B0] leading-relaxed">
              {community.description}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setJoinedIds(toggleCommunityMembership(community.id))}
            className={`inline-flex items-center gap-1.5 px-6 py-3 rounded-full text-xs font-semibold transition-colors shrink-0 ${
              isJoined
                ? 'bg-[#EF865D] text-[#122D25]'
                : 'bg-[#D9F36A] text-[#122D25] hover:opacity-90'
            }`}
          >
            {isJoined && <Check className="w-4 h-4" />}
            {isJoined ? 'Joined Biome' : 'Join Biome'}
          </button>
        </div>
      </section>

      <div className="max-w-[1320px] mx-auto px-5 sm:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-8 space-y-4">
          <h2 className="font-mono-tech text-[10px] uppercase tracking-widest text-[var(--ink-muted)] pb-2 border-b border-[var(--border-hairline)]">
            Biome Dispatches ({communityPosts.length})
          </h2>
          {communityPosts.length === 0 ? (
            <div className="py-10 text-center text-xs text-[var(--ink-secondary)]">
              No dispatches in this biome yet.
            </div>
          ) : (
            <div>
              {communityPosts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  bookmarked={bookmarks.has(post.id)}
                  onToggleLike={handleToggleLike}
                  onToggleBookmark={handleToggleBookmark}
                />
              ))}
            </div>
          )}
        </div>

        <aside className="lg:col-span-4 lg:pl-8 lg:border-l lg:border-[var(--border-hairline)] space-y-3">
          <div className="flex items-center gap-2">
            <Sprout className="w-4 h-4 text-[var(--accent-coral)]" />
            <h2 className="font-mono-tech text-[10px] uppercase tracking-widest text-[var(--ink-muted)]">
              Resident Taxa ({memberSpecies.length})
            </h2>
          </div>
          <ul className="space-y-2">
            {memberSpecies.map((sp) => (
              <li key={sp.id}>
                <Link
                  to={`/species/${sp.slug}`}
                  className="flex items-center gap-3 p-2 rounded-xl hover:bg-[var(--bg-subtle)] transition-colors group"
                >
                  <SpeciesAvatar src={sp.image_url} alt={sp.common_name} size="sm" />
                  <div className="min-w-0">
                    <span className="text-xs font-semibold text-[var(--ink-primary)] group-hover:underline truncate block">
                      {sp.common_name}
                    </span>
                    <span className="text-[11px] italic text-[var(--ink-muted)] truncate block">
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
