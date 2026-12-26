import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Heart,
  MessageCircle,
  Send,
  Share2,
  Sparkles,
} from 'lucide-react';
import { getSpeciesBySlug } from '../../lib/data';
import { addComment, loadComments } from '../../lib/socialStore';
import type { Comment, Post } from '../../types/botanica';
import { SpeciesAvatar } from '../species/SpeciesAvatar';

interface PostCardProps {
  post: Post;
  bookmarked: boolean;
  onToggleLike: (postId: string) => void;
  onToggleBookmark: (postId: string) => void;
}

function formatRelativeTime(iso: string): string {
  const diffHours = Math.max(
    1,
    Math.round((Date.now() - new Date(iso).getTime()) / (1000 * 60 * 60))
  );
  if (diffHours < 24) return `${diffHours}h ago`;
  return `${Math.floor(diffHours / 24)}d ago`;
}

export function PostCard({
  post,
  bookmarked,
  onToggleLike,
  onToggleBookmark,
}: PostCardProps) {
  const species = getSpeciesBySlug(post.species_id);
  const [showComments, setShowComments] = useState(false);
  const [showScience, setShowScience] = useState(false);
  const [copied, setCopied] = useState(false);
  const [comments, setComments] = useState<Comment[]>(() => loadComments(post.id));
  const [commentText, setCommentText] = useState('');

  if (!species) return null;

  const isStory = post.post_type === 'anthropomorphic';

  function handleCommentSubmit(e: FormEvent) {
    e.preventDefault();
    if (!commentText.trim()) return;
    const created = addComment(post.id, commentText);
    setComments((prev) => [...prev, created]);
    setCommentText('');
  }

  function handleShare() {
    const url = `${window.location.origin}/species/${species?.slug}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  return (
    <article className="py-6 border-b border-[var(--border-hairline)] last:border-b-0">
      <div
        className={
          isStory
            ? 'space-y-4'
            : 'grid grid-cols-1 sm:grid-cols-12 gap-5 items-start'
        }
      >
        {/* For Ecological Notes: side-by-side botanical plate */}
        {!isStory && species.image_url && (
          <Link
            to={`/species/${species.slug}`}
            className="sm:col-span-4 block overflow-hidden rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-subtle)] group"
          >
            <img
              src={species.image_url}
              alt={species.common_name}
              className="w-full h-44 sm:h-40 object-cover group-hover:scale-[1.03] transition-transform duration-500"
              loading="lazy"
            />
          </Link>
        )}

        <div className={isStory ? 'space-y-4' : 'sm:col-span-8 space-y-3'}>
          {/* Header Metadata */}
          <div className="flex items-center justify-between gap-3">
            <Link
              to={`/species/${species.slug}`}
              className="flex items-center gap-2.5 group min-w-0"
            >
              <SpeciesAvatar src={species.image_url} alt={species.common_name} size="sm" />
              <div className="min-w-0">
                <span className="text-xs font-semibold text-[var(--ink-primary)] group-hover:text-[var(--accent-primary)] group-hover:underline truncate block">
                  {species.common_name}
                </span>
                <span className="text-[11px] italic text-[var(--ink-secondary)] truncate block">
                  {species.scientific_name} &bull; {formatRelativeTime(post.created_at)}
                </span>
              </div>
            </Link>

            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-mono-tech text-[10px] uppercase tracking-wider shrink-0 border ${
                isStory
                  ? 'border-[var(--accent-secondary)]/35 text-[var(--accent-secondary)] bg-[var(--accent-secondary)]/10'
                  : 'border-[var(--accent-primary)]/30 text-[var(--accent-primary)] bg-[var(--accent-sage)]/45'
              }`}
            >
              {isStory ? (
                <>
                  <Sparkles className="w-3 h-3" />
                  Story Voice
                </>
              ) : (
                <>
                  <BookOpen className="w-3 h-3" />
                  Field Note
                </>
              )}
            </span>
          </div>

          {/* Distinct Editorial Caption Treatment */}
          {isStory ? (
            <blockquote className="pl-4 sm:pl-5 border-l-2 border-[var(--accent-secondary)]">
              <p className="font-editorial italic text-xl sm:text-2xl text-[var(--ink-primary)] leading-snug">
                &ldquo;{post.caption}&rdquo;
              </p>
            </blockquote>
          ) : (
            <p className="text-[15px] text-[var(--ink-primary)] leading-relaxed">
              {post.caption}
            </p>
          )}

          {/* Collapsible Scientific Context + Source */}
          {post.scientific_fact && (
            <div className="pt-1">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setShowScience((v) => !v)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent-primary)] hover:underline"
                >
                  {showScience ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                  {showScience ? 'Hide scientific context' : 'Scientific context'}
                </button>

                <a
                  href={species.source_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-mono-tech text-[10px] uppercase tracking-wider text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                >
                  GBIF
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>

              {showScience && (
                <p className="mt-2.5 text-xs text-[var(--ink-secondary)] leading-relaxed bg-[var(--bg-surface)] px-4 py-3 rounded-xl border border-[var(--border-hairline)]">
                  {post.scientific_fact}
                </p>
              )}
            </div>
          )}

          {/* Minimal Action Bar */}
          <div className="flex items-center gap-1 pt-1">
            <button
              type="button"
              onClick={() => onToggleLike(post.id)}
              className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full transition-colors ${
                post.liked_by_me
                  ? 'text-[var(--accent-secondary)] bg-[var(--accent-secondary)]/10'
                  : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)]'
              }`}
            >
              <Heart
                className={`w-3.5 h-3.5 ${
                  post.liked_by_me
                    ? 'fill-[var(--accent-secondary)] text-[var(--accent-secondary)] animate-heart-pop'
                    : ''
                }`}
              />
              <span className="font-mono-tech text-[11px]">{post.likes_count ?? 0}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowComments((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span className="font-mono-tech text-[11px]">{comments.length}</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full text-[var(--ink-secondary)] hover:bg-[var(--bg-subtle)] transition-colors"
              title="Copy species link"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-[var(--accent-primary)]" /> : <Share2 className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Share'}</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleBookmark(post.id)}
              className={`ml-auto p-1.5 rounded-full transition-colors ${
                bookmarked
                  ? 'text-[var(--accent-gold)] bg-[var(--accent-gold)]/15'
                  : 'text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--ink-primary)]'
              }`}
              aria-label="Bookmark dispatch"
            >
              <Bookmark className={`w-3.5 h-3.5 ${bookmarked ? 'fill-[var(--accent-gold)]' : ''}`} />
            </button>
          </div>

          {/* Comments */}
          {showComments && (
            <div className="pt-3 space-y-2.5">
              {comments.length > 0 && (
                <ul className="space-y-1.5">
                  {comments.map((c) => (
                    <li
                      key={c.id}
                      className="px-3.5 py-2 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs"
                    >
                      <span className="font-semibold text-[var(--ink-primary)] mr-1.5">
                        {c.author_name}
                      </span>
                      <span className="text-[var(--ink-secondary)]">{c.content}</span>
                    </li>
                  ))}
                </ul>
              )}

              <form onSubmit={handleCommentSubmit} className="flex items-center gap-2">
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Add an observation or reply…"
                  className="flex-1 px-3.5 py-2 rounded-full bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent-primary)]"
                />
                <button
                  type="submit"
                  disabled={!commentText.trim()}
                  className="p-2 rounded-full btn-primary disabled:opacity-40"
                  aria-label="Post comment"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
