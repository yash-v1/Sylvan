import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Heart,
  MessageCircle,
  Send,
  Sparkles,
} from 'lucide-react';
import { getSpeciesBySlug } from '../../lib/data';
import { addComment, loadComments } from '../../lib/socialStore';
import type { Comment, Post } from '../../types/botanica';
import { SpeciesAvatar } from '../species/SpeciesAvatar';

interface PostCardProps {
  post: Post;
  onToggleLike: (postId: string) => void;
}

function formatRelativeTime(iso: string): string {
  const diffHours = Math.max(
    1,
    Math.round((Date.now() - new Date(iso).getTime()) / (1000 * 60 * 60))
  );
  if (diffHours < 24) return `${diffHours}h ago`;
  const days = Math.floor(diffHours / 24);
  return `${days}d ago`;
}

export function PostCard({ post, onToggleLike }: PostCardProps) {
  const species = getSpeciesBySlug(post.species_id);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<Comment[]>(() => loadComments(post.id));
  const [commentText, setCommentText] = useState('');

  if (!species) return null;

  const isAnthropomorphic = post.post_type === 'anthropomorphic';

  function handleCommentSubmit(e: FormEvent) {
    e.preventDefault();
    if (!commentText.trim()) return;
    const created = addComment(post.id, commentText);
    setComments((prev) => [...prev, created]);
    setCommentText('');
  }

  return (
    <article className="bg-white rounded-2xl border border-[#DCE5DC] p-5 space-y-4">
      {/* Author Header */}
      <div className="flex items-start justify-between gap-3">
        <Link
          to={`/species/${species.slug}`}
          className="flex items-center gap-3 group min-w-0"
        >
          <SpeciesAvatar src={species.image_url} alt={species.common_name} size="md" />
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-[#14281D] group-hover:text-[#254F3A] group-hover:underline truncate">
              {species.common_name}
            </h2>
            <p className="text-xs italic text-[#5E7E67] truncate">
              {species.scientific_name} &bull; {formatRelativeTime(post.created_at)}
            </p>
          </div>
        </Link>

        <span
          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium shrink-0 ${
            isAnthropomorphic
              ? 'bg-[#F4EDE4] text-[#8C6239]'
              : 'bg-[#EEF3EE] text-[#1B3B2B]'
          }`}
          title={
            isAnthropomorphic
              ? 'Fictional first-person caption for engagement'
              : 'Educational post grounded in ecological records'
          }
        >
          {isAnthropomorphic ? (
            <>
              <Sparkles className="w-3 h-3" />
              Story Caption
            </>
          ) : (
            <>
              <BookOpen className="w-3 h-3" />
              Ecological Note
            </>
          )}
        </span>
      </div>

      {/* Caption */}
      <p className="text-[15px] text-[#14281D] leading-relaxed">
        {post.caption}
      </p>

      {/* Scientific Context Callout (clearly separated from fictional voice) */}
      {post.scientific_fact && (
        <div className="p-3.5 rounded-xl bg-[#F7F6F2] border border-[#EEF3EE] text-xs text-[#395243] leading-relaxed">
          <span className="font-semibold text-[#1B3B2B] uppercase tracking-wider text-[10px] block mb-1">
            Scientific Context
          </span>
          {post.scientific_fact}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-4 pt-1 border-t border-[#F7F6F2]">
        <button
          type="button"
          onClick={() => onToggleLike(post.id)}
          className={`inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full transition-colors ${
            post.liked_by_me
              ? 'bg-rose-50 text-rose-700'
              : 'text-[#5E7E67] hover:bg-[#EEF3EE] hover:text-[#14281D]'
          }`}
        >
          <Heart
            className={`w-4 h-4 ${post.liked_by_me ? 'fill-rose-600 text-rose-600' : ''}`}
          />
          <span>{post.likes_count ?? 0}</span>
        </button>

        <button
          type="button"
          onClick={() => setShowComments((v) => !v)}
          className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full text-[#5E7E67] hover:bg-[#EEF3EE] hover:text-[#14281D] transition-colors"
        >
          <MessageCircle className="w-4 h-4" />
          <span>{comments.length}</span>
        </button>

        <Link
          to={`/species/${species.slug}`}
          className="ml-auto text-xs font-medium text-[#1B3B2B] hover:underline"
        >
          View Profile →
        </Link>
      </div>

      {/* Comments Drawer */}
      {showComments && (
        <div className="pt-3 border-t border-[#EEF3EE] space-y-3">
          {comments.length > 0 && (
            <ul className="space-y-2">
              {comments.map((c) => (
                <li
                  key={c.id}
                  className="px-3 py-2 rounded-xl bg-[#F7F6F2] text-xs"
                >
                  <span className="font-semibold text-[#14281D] mr-1.5">
                    {c.author_name}
                  </span>
                  <span className="text-[#395243]">{c.content}</span>
                </li>
              ))}
            </ul>
          )}

          <form onSubmit={handleCommentSubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Add an observation or comment…"
              className="flex-1 px-3.5 py-2 rounded-full bg-[#F7F6F2] border border-[#DCE5DC] text-xs text-[#14281D] placeholder:text-[#7D9484] focus:outline-none focus:border-[#1B3B2B]"
            />
            <button
              type="submit"
              disabled={!commentText.trim()}
              className="p-2 rounded-full bg-[#1B3B2B] text-white hover:bg-[#254F3A] disabled:opacity-40 transition-colors"
              aria-label="Post comment"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </article>
  );
}
