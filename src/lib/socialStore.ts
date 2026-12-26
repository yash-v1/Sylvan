import { INITIAL_POSTS } from '../data/communitiesAndPosts';
import type { Comment, Post } from '../types/botanica';

const POSTS_KEY = 'botanica_posts_v1';
const LIKES_KEY = 'botanica_likes_v1';
const BOOKMARKS_KEY = 'botanica_bookmarks_v1';
const COMMENTS_KEY = 'botanica_comments_v1';
const MEMBERSHIPS_KEY = 'botanica_memberships_v1';
const FIELD_NOTES_KEY = 'botanica_field_notes_v1';

const INITIAL_COMMENTS: Comment[] = [
  {
    id: 'c-1',
    post_id: 'post-sunflower-1',
    author_name: 'Meadow Observer',
    content: 'Spot-on! Both honey bees and bumblebees were active on sunflowers in our GloBI network.',
    created_at: '2026-12-25T10:05:00Z',
  },
  {
    id: 'c-2',
    post_id: 'post-sunflower-1',
    author_name: 'Pollination Lab',
    content: 'Sequential floret opening really extends the foraging window.',
    created_at: '2026-12-25T10:42:00Z',
  },
  {
    id: 'c-3',
    post_id: 'post-mangrove-1',
    author_name: 'Coastal Watch',
    content: 'Prop roots are doing double duty for shoreline protection and crab habitat.',
    created_at: '2026-12-25T08:10:00Z',
  },
  {
    id: 'c-4',
    post_id: 'post-oak-1',
    author_name: 'Woodland Walker',
    content: 'Those mycorrhizal connections with Fly Agaric are easy to overlook!',
    created_at: '2026-12-24T19:15:00Z',
  },
];

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function loadPosts(): Post[] {
  const posts = readJson<Post[]>(POSTS_KEY, INITIAL_POSTS);
  const likedIds = new Set(readJson<string[]>(LIKES_KEY, []));
  const comments = readJson<Comment[]>(COMMENTS_KEY, INITIAL_COMMENTS);

  return posts.map((p) => {
    const postComments = comments.filter((c) => c.post_id === p.id);
    const liked = likedIds.has(p.id);
    return {
      ...p,
      liked_by_me: liked,
      likes_count: (p.likes_count ?? 0) + (liked ? 1 : 0),
      comments_count: postComments.length,
    };
  });
}

export function createPost(
  input: Omit<Post, 'id' | 'created_at' | 'likes_count' | 'comments_count'>
): Post {
  const existing = readJson<Post[]>(POSTS_KEY, INITIAL_POSTS);
  const newPost: Post = {
    ...input,
    id: `post-${crypto.randomUUID().slice(0, 8)}`,
    created_at: new Date().toISOString(),
    likes_count: 0,
    comments_count: 0,
  };
  localStorage.setItem(POSTS_KEY, JSON.stringify([newPost, ...existing]));
  return newPost;
}

export function toggleLike(postId: string): boolean {
  const liked = new Set(readJson<string[]>(LIKES_KEY, []));
  let nowLiked = false;
  if (liked.has(postId)) {
    liked.delete(postId);
  } else {
    liked.add(postId);
    nowLiked = true;
  }
  localStorage.setItem(LIKES_KEY, JSON.stringify(Array.from(liked)));
  return nowLiked;
}

export function loadBookmarks(): Set<string> {
  return new Set(readJson<string[]>(BOOKMARKS_KEY, []));
}

export function toggleBookmark(postId: string): Set<string> {
  const bookmarks = loadBookmarks();
  if (bookmarks.has(postId)) {
    bookmarks.delete(postId);
  } else {
    bookmarks.add(postId);
  }
  localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(Array.from(bookmarks)));
  return bookmarks;
}

export function loadComments(postId: string): Comment[] {
  const all = readJson<Comment[]>(COMMENTS_KEY, INITIAL_COMMENTS);
  return all.filter((c) => c.post_id === postId);
}

export function addComment(
  postId: string,
  content: string,
  authorName = 'Botanica Explorer'
): Comment {
  const all = readJson<Comment[]>(COMMENTS_KEY, INITIAL_COMMENTS);
  const next: Comment = {
    id: `c-${crypto.randomUUID().slice(0, 8)}`,
    post_id: postId,
    author_name: authorName.trim() || 'Botanica Explorer',
    content: content.trim(),
    created_at: new Date().toISOString(),
  };
  localStorage.setItem(COMMENTS_KEY, JSON.stringify([...all, next]));
  return next;
}

export function loadJoinedCommunities(): Set<string> {
  return new Set(readJson<string[]>(MEMBERSHIPS_KEY, ['pollinator-networks']));
}

export function toggleCommunityMembership(communityId: string): Set<string> {
  const joined = loadJoinedCommunities();
  if (joined.has(communityId)) {
    joined.delete(communityId);
  } else {
    joined.add(communityId);
  }
  localStorage.setItem(MEMBERSHIPS_KEY, JSON.stringify(Array.from(joined)));
  return joined;
}

export interface FieldNote {
  id: string;
  species_id: string;
  text: string;
  created_at: string;
}

export function loadFieldNotes(speciesId: string): FieldNote[] {
  const all = readJson<FieldNote[]>(FIELD_NOTES_KEY, []);
  return all.filter((n) => n.species_id === speciesId);
}

export function addFieldNote(speciesId: string, text: string): FieldNote {
  const all = readJson<FieldNote[]>(FIELD_NOTES_KEY, []);
  const note: FieldNote = {
    id: `fn-${crypto.randomUUID().slice(0, 8)}`,
    species_id: speciesId,
    text: text.trim(),
    created_at: new Date().toISOString(),
  };
  localStorage.setItem(FIELD_NOTES_KEY, JSON.stringify([note, ...all]));
  return note;
}
