import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Compass, Sparkles } from 'lucide-react';
import { getAllSpecies } from '../lib/data';
import {
  createPost,
  loadBookmarks,
  loadPosts,
  toggleBookmark,
  toggleLike,
} from '../lib/socialStore';
import { CreatePostModal } from '../components/feed/CreatePostModal';
import { PostCard } from '../components/feed/PostCard';
import { RightRail } from '../components/layout/RightRail';
import { SpeciesAvatar } from '../components/species/SpeciesAvatar';
import type { Post, PostType } from '../types/botanica';

export function FeedPage() {
  const [posts, setPosts] = useState<Post[]>(() => loadPosts());
  const [bookmarks, setBookmarks] = useState<Set<string>>(() => loadBookmarks());
  const [filter, setFilter] = useState<'all' | PostType | 'saved'>('all');

  const allSpecies = useMemo(() => getAllSpecies(), []);
  const dailySpecies = useMemo(() => {
    const dayIndex = new Date().getDate() % allSpecies.length;
    return allSpecies[dayIndex];
  }, [allSpecies]);

  const visiblePosts = useMemo(() => {
    if (filter === 'all') return posts;
    if (filter === 'saved') return posts.filter((p) => bookmarks.has(p.id));
    return posts.filter((p) => p.post_type === filter);
  }, [posts, filter, bookmarks]);

  function handleToggleLike(postId: string) {
    toggleLike(postId);
    setPosts(loadPosts());
  }

  function handleToggleBookmark(postId: string) {
    setBookmarks(toggleBookmark(postId));
  }

  function handleCreatePost(input: {
    species_id: string;
    community_id: string | null;
    post_type: PostType;
    caption: string;
    scientific_fact: string | null;
  }) {
    createPost(input);
    setPosts(loadPosts());
  }

  return (
    <div className="space-y-12">
      {/* 1. Full-Bleed Botanical Editorial Hero */}
      {dailySpecies && (
        <section className="relative w-full min-h-[60vh] sm:min-h-[66vh] flex items-end overflow-hidden bg-[#122D25]">
          {dailySpecies.image_url && (
            <img
              src={dailySpecies.image_url}
              alt={dailySpecies.common_name}
              className="absolute inset-0 w-full h-full object-cover opacity-80"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A1713] via-[#0A1713]/45 to-black/20" />

          <div className="relative z-10 w-full max-w-[1320px] mx-auto px-5 sm:px-10 pb-10 sm:pb-14 pt-24 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
            <div className="lg:col-span-8 space-y-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#122D25]/80 backdrop-blur-md border border-white/15 font-mono-tech text-[10px] uppercase tracking-widest text-[#D9F36A]">
                <Sparkles className="w-3 h-3" />
                Today&apos;s Discovery &bull; {dailySpecies.organism_group}
              </span>
              <h1 className="font-editorial text-5xl sm:text-7xl font-medium tracking-tight text-[#F3EFE5] leading-[0.98]">
                {dailySpecies.common_name}
              </h1>
              <p className="font-editorial italic text-xl sm:text-2xl text-[#A7C8B0]">
                {dailySpecies.scientific_name}
              </p>
            </div>

            <div className="lg:col-span-4 space-y-4 lg:text-right">
              <p className="text-sm text-[#F3EFE5]/85 leading-relaxed">
                {dailySpecies.ecological_role}
              </p>
              <div className="flex flex-wrap lg:justify-end gap-2.5">
                <Link
                  to={`/species/${dailySpecies.slug}`}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#D9F36A] text-[#122D25] text-xs font-semibold hover:opacity-90 transition-opacity"
                >
                  Open Dossier
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  to={`/explore?focus=${dailySpecies.slug}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/12 backdrop-blur-md border border-white/20 text-[#F3EFE5] text-xs font-medium hover:bg-white/20 transition-colors"
                >
                  <Compass className="w-3.5 h-3.5" />
                  Trace Network
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 2. Horizontal Specimen Discovery Strip */}
      <section className="max-w-[1320px] mx-auto px-5 sm:px-10 space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[var(--ink-muted)]">
            Living Network &bull; {allSpecies.length} Documented Taxa
          </span>
          <Link
            to="/species"
            className="text-xs font-semibold text-[var(--ink-primary)] hover:underline"
          >
            Browse Archive →
          </Link>
        </div>

        <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
          {allSpecies.slice(0, 14).map((sp) => (
            <Link
              key={sp.id}
              to={`/species/${sp.slug}`}
              className="group shrink-0 w-36 space-y-2"
            >
              <div className="w-36 h-44 rounded-2xl overflow-hidden border border-[var(--border-hairline)] bg-[var(--bg-subtle)] relative">
                {sp.image_url ? (
                  <img
                    src={sp.image_url}
                    alt={sp.common_name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <SpeciesAvatar src={null} alt={sp.common_name} size="lg" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                <div className="absolute bottom-2.5 left-2.5 right-2.5">
                  <p className="text-xs font-semibold text-white truncate">
                    {sp.common_name}
                  </p>
                  <p className="text-[10px] italic text-white/75 truncate">
                    {sp.scientific_name}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Asymmetrical Field Dispatches + Open Discovery Rail */}
      <section className="max-w-[1320px] mx-auto px-5 sm:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border-hairline)]">
            <h2 className="font-editorial text-3xl font-medium text-[var(--ink-primary)]">
              Field Dispatches
            </h2>
            <div className="flex flex-wrap gap-1.5">
              {[
                { value: 'all', label: 'All' },
                { value: 'anthropomorphic', label: 'Story Voice' },
                { value: 'educational', label: 'Field Notes' },
                { value: 'saved', label: `Saved (${bookmarks.size})` },
              ].map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setFilter(tab.value as 'all' | PostType | 'saved')}
                  className={`px-3.5 py-1.5 rounded-full text-xs transition-colors ${
                    filter === tab.value
                      ? 'btn-primary'
                      : 'btn-secondary'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <CreatePostModal onCreate={handleCreatePost} />

          {visiblePosts.length === 0 ? (
            <div className="py-14 text-center space-y-2 border-b border-[var(--border-hairline)]">
              <p className="font-editorial text-2xl text-[var(--ink-primary)]">
                No saved dispatches yet
              </p>
              <p className="text-xs text-[var(--ink-secondary)]">
                Bookmark any dispatch to collect it here.
              </p>
            </div>
          ) : (
            <div>
              {visiblePosts.map((post) => (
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

        <div className="lg:col-span-4">
          <RightRail />
        </div>
      </section>
    </div>
  );
}
