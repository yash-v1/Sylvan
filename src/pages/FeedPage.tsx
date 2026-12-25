import { useMemo, useState } from 'react';
import { Leaf } from 'lucide-react';
import { createPost, loadPosts, toggleLike } from '../lib/socialStore';
import { CreatePostModal } from '../components/feed/CreatePostModal';
import { PostCard } from '../components/feed/PostCard';
import { RightRail } from '../components/layout/RightRail';
import type { Post, PostType } from '../types/botanica';

export function FeedPage() {
  const [posts, setPosts] = useState<Post[]>(() => loadPosts());
  const [filter, setFilter] = useState<'all' | PostType>('all');

  const visiblePosts = useMemo(() => {
    if (filter === 'all') return posts;
    return posts.filter((p) => p.post_type === filter);
  }, [posts, filter]);

  function handleToggleLike(postId: string) {
    toggleLike(postId);
    setPosts(loadPosts());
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
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
      {/* Main Feed Column */}
      <div className="lg:col-span-2 space-y-5">
        <div className="bg-white rounded-2xl border border-[#DCE5DC] p-5 sm:p-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EEF3EE] text-[#1B3B2B] text-xs font-medium mb-2.5">
            <Leaf className="w-3.5 h-3.5" />
            Botanical Social Feed
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#14281D]">
            Where Every Species Has a Story
          </h1>
          <p className="text-sm text-[#5E7E67] mt-1">
            Follow species updates, ecological events, and the scientific facts behind them.
          </p>

          <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-[#EEF3EE]">
            {[
              { value: 'all', label: 'All Posts' },
              { value: 'anthropomorphic', label: 'Story Captions' },
              { value: 'educational', label: 'Ecological Notes' },
            ].map((tab) => (
              <button
                key={tab.value}
                type="button"
                onClick={() => setFilter(tab.value as 'all' | PostType)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors ${
                  filter === tab.value
                    ? 'bg-[#1B3B2B] text-white'
                    : 'bg-[#EEF3EE] text-[#395243] hover:bg-[#DCE5DC]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <CreatePostModal onCreate={handleCreatePost} />

        <div className="space-y-4">
          {visiblePosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              onToggleLike={handleToggleLike}
            />
          ))}
        </div>
      </div>

      {/* Right Rail */}
      <RightRail />
    </div>
  );
}
