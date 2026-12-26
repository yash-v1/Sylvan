import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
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
  const [showAll, setShowAll] = useState(false);

  const allSpecies = useMemo(() => getAllSpecies(), []);

  const filteredPosts = useMemo(() => {
    if (filter === 'all') return posts;
    if (filter === 'saved') return posts.filter((p) => bookmarks.has(p.id));
    return posts.filter((p) => p.post_type === filter);
  }, [posts, filter, bookmarks]);

  const visiblePosts = showAll ? filteredPosts : filteredPosts.slice(0, 4);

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
    <div className="space-y-10">
      {/* Main Feed Immediately Visible Above the Fold */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
        <div className="lg:col-span-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[var(--border-hairline)]">
            <div>
              <h1 className="font-editorial text-3xl sm:text-4xl font-medium text-[var(--ink-primary)]">
                Field Dispatches
              </h1>
              <p className="text-xs text-[var(--ink-secondary)] mt-0.5">
                Stories and documented ecological observations from the network.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[
                { value: 'all', label: 'All' },
                { value: 'anthropomorphic', label: 'Stories' },
                { value: 'educational', label: 'Notes' },
                { value: 'saved', label: `Saved (${bookmarks.size})` },
              ].map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => {
                    setFilter(tab.value as 'all' | PostType | 'saved');
                    setShowAll(false);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs transition-colors ${
                    filter === tab.value ? 'btn-primary' : 'btn-tertiary'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <CreatePostModal onCreate={handleCreatePost} />

          {visiblePosts.length === 0 ? (
            <div className="py-14 text-center space-y-2">
              <p className="font-editorial text-2xl text-[var(--ink-primary)]">
                No saved dispatches yet
              </p>
              <p className="text-xs text-[var(--ink-secondary)]">
                Bookmark any dispatch to collect it here.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {visiblePosts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  bookmarked={bookmarks.has(post.id)}
                  onToggleLike={handleToggleLike}
                  onToggleBookmark={handleToggleBookmark}
                />
              ))}

              {filteredPosts.length > 4 && (
                <div className="pt-4">
                  <button
                    type="button"
                    onClick={() => setShowAll((v) => !v)}
                    className="px-5 py-2.5 rounded-full btn-secondary text-xs"
                  >
                    {showAll
                      ? 'Show Fewer Dispatches'
                      : `Show All ${filteredPosts.length} Dispatches`}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="lg:col-span-4">
          <RightRail />
        </div>
      </section>

      {/* Compact Specimen Strip Below the Feed */}
      <section className="space-y-4 pt-4 border-t border-[var(--border-hairline)]">
        <div className="flex items-baseline justify-between">
          <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[var(--ink-secondary)]">
            Specimen Index
          </span>
          <Link
            to="/species"
            className="text-xs font-medium text-[var(--accent-primary)] hover:underline"
          >
            All {allSpecies.length} Species →
          </Link>
        </div>

        <div className="flex gap-4 overflow-x-auto no-scrollbar py-1">
          {allSpecies.slice(0, 10).map((sp) => (
            <Link
              key={sp.id}
              to={`/species/${sp.slug}`}
              className="group shrink-0 w-36 space-y-2"
            >
              <div className="w-36 aspect-[4/3] rounded-xl overflow-hidden bg-[var(--bg-elevated)]">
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
              </div>
              <p className="text-xs font-semibold text-[var(--ink-primary)] truncate group-hover:text-[var(--accent-primary)]">
                {sp.common_name}
              </p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
