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
      <div className="max-w-xl mx-auto py-16 text-center space-y-3">
        <h1 className="font-editorial text-3xl font-medium text-[var(--ink-primary)]">
          Biome Not Found
        </h1>
        <Link
          to="/communities"
          className="inline-flex items-center gap-2 px-5 py-2 rounded-full btn-primary text-xs"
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
    <div className="space-y-14">
      <div>
        <Link
          to="/communities"
          className="inline-flex items-center gap-1.5 font-mono-tech text-[11px] uppercase tracking-wider text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          All Biomes
        </Link>
      </div>

      {/* Unboxed Asymmetric Biome Header */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 h-[260px] sm:h-[340px] rounded-tr-[4rem] rounded-bl-[2.5rem] rounded-tl-xl rounded-br-xl overflow-hidden bg-[var(--bg-elevated)]">
          {heroImage && (
            <img
              src={heroImage}
              alt={community.name}
              className="w-full h-full object-cover"
            />
          )}
        </div>

        <div className="lg:col-span-6 space-y-4">
          <div className="flex items-center gap-2 font-mono-tech text-[11px] text-[var(--accent-primary)]">
            <Users className="w-3.5 h-3.5" />
            {memberCount} members &bull; {memberSpecies.length} documented taxa
          </div>
          <h1 className="font-editorial text-4xl sm:text-6xl font-medium tracking-tight text-[var(--ink-primary)] leading-[1.03]">
            {community.name}
          </h1>
          <p className="text-sm text-[var(--ink-secondary)] leading-relaxed max-w-xl">
            {community.description}
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => setJoinedIds(toggleCommunityMembership(community.id))}
              className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-xs transition-colors ${
                isJoined ? 'btn-primary' : 'btn-secondary'
              }`}
            >
              {isJoined && <Check className="w-4 h-4" />}
              {isJoined ? 'Joined Biome' : 'Join Biome'}
            </button>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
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
            <Sprout className="w-4 h-4 text-[var(--accent-primary)]" />
            <h2 className="font-mono-tech text-[10px] uppercase tracking-widest text-[var(--ink-muted)]">
              Resident Taxa ({memberSpecies.length})
            </h2>
          </div>
          <ul className="space-y-2">
            {memberSpecies.map((sp) => (
              <li key={sp.id}>
                <Link
                  to={`/species/${sp.slug}`}
                  className="flex items-center gap-3 py-2 hover:text-[var(--accent-primary)] transition-colors group"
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
