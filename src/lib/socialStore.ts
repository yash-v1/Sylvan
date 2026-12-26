import { INITIAL_POSTS } from '../data/communitiesAndPosts';
import { getSessionId, isSupabaseConfigured, supabase } from './supabase';
import type { Comment, Post } from '../types/botanica';

const POSTS_KEY = 'sylvan_posts_v1';
const LIKES_KEY = 'sylvan_likes_v1';
const BOOKMARKS_KEY = 'sylvan_bookmarks_v1';
const COMMENTS_KEY = 'sylvan_comments_v1';
const MEMBERSHIPS_KEY = 'sylvan_memberships_v1';
const FIELD_NOTES_KEY = 'sylvan_field_notes_v1';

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

// Background Supabase sync helpers (gracefully no-op if Supabase isn't configured)
async function resolveSpeciesUuid(slug: string): Promise<string | null> {
  if (!supabase) return null;
  const { data } = await supabase.from('species').select('id').eq('slug', slug).maybeSingle();
  return data?.id ?? null;
}

async function resolveCommunityUuid(slug: string): Promise<string | null> {
  if (!supabase) return null;
  const { data } = await supabase.from('communities').select('id').eq('slug', slug).maybeSingle();
  return data?.id ?? null;
}

export async function syncSocialFromSupabase(): Promise<void> {
  if (!isSupabaseConfigured || !supabase) return;
  try {
    const sessionId = getSessionId();
    const [{ data: speciesRows }, { data: communityRows }, { data: postRows }, { data: likeRows }, { data: memberRows }] =
      await Promise.all([
        supabase.from('species').select('id, slug'),
        supabase.from('communities').select('id, slug'),
        supabase.from('posts').select('*').order('created_at', { ascending: false }),
        supabase.from('likes').select('post_id, session_id'),
        supabase.from('community_members').select('community_id, session_id').eq('session_id', sessionId),
      ]);

    if (postRows && postRows.length > 0 && speciesRows) {
      const slugBySpeciesId = new Map(speciesRows.map((s) => [s.id, s.slug]));
      const slugByCommunityId = new Map((communityRows ?? []).map((c) => [c.id, c.slug]));

      const mappedPosts: Post[] = postRows
        .map((p) => ({
          id: p.id,
          species_id: slugBySpeciesId.get(p.species_id) ?? p.species_id,
          community_id: p.community_id ? slugByCommunityId.get(p.community_id) ?? null : null,
          post_type: p.post_type,
          caption: p.caption,
          scientific_fact: p.scientific_fact,
          created_at: p.created_at,
          likes_count: (likeRows ?? []).filter((l) => l.post_id === p.id).length,
          comments_count: 0,
        }))
        .filter((p) => Boolean(p.species_id));

      localStorage.setItem(POSTS_KEY, JSON.stringify(mappedPosts));

      const myLikes = (likeRows ?? [])
        .filter((l) => l.session_id === sessionId)
        .map((l) => l.post_id);
      localStorage.setItem(LIKES_KEY, JSON.stringify(myLikes));
    }

    if (memberRows && communityRows) {
      const slugByCommunityId = new Map(communityRows.map((c) => [c.id, c.slug]));
      const myCommunities = memberRows
        .map((m) => slugByCommunityId.get(m.community_id))
        .filter((s): s is string => Boolean(s));
      if (myCommunities.length > 0) {
        localStorage.setItem(MEMBERSHIPS_KEY, JSON.stringify(myCommunities));
      }
    }
  } catch {
    // Keep local cache if network/Supabase is unreachable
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
    id: crypto.randomUUID(),
    created_at: new Date().toISOString(),
    likes_count: 0,
    comments_count: 0,
  };
  localStorage.setItem(POSTS_KEY, JSON.stringify([newPost, ...existing]));

  if (isSupabaseConfigured && supabase) {
    resolveSpeciesUuid(input.species_id).then((speciesUuid) => {
      if (!speciesUuid || !supabase) return;
      supabase
        .from('posts')
        .insert({
          id: newPost.id,
          species_id: speciesUuid,
          post_type: input.post_type,
          caption: input.caption,
          scientific_fact: input.scientific_fact,
        })
        .then(() => {});
    });
  }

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

  if (isSupabaseConfigured && supabase) {
    const sessionId = getSessionId();
    if (nowLiked) {
      supabase.from('likes').insert({ post_id: postId, session_id: sessionId }).then(() => {});
    } else {
      supabase
        .from('likes')
        .delete()
        .eq('post_id', postId)
        .eq('session_id', sessionId)
        .then(() => {});
    }
  }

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
  authorName = 'Sylvan Explorer'
): Comment {
  const all = readJson<Comment[]>(COMMENTS_KEY, INITIAL_COMMENTS);
  const next: Comment = {
    id: crypto.randomUUID(),
    post_id: postId,
    author_name: authorName.trim() || 'Sylvan Explorer',
    content: content.trim(),
    created_at: new Date().toISOString(),
  };
  localStorage.setItem(COMMENTS_KEY, JSON.stringify([...all, next]));

  if (isSupabaseConfigured && supabase) {
    supabase
      .from('comments')
      .insert({
        id: next.id,
        post_id: postId,
        author_name: next.author_name,
        content: next.content,
      })
      .then(() => {});
  }

  return next;
}

export function loadJoinedCommunities(): Set<string> {
  return new Set(readJson<string[]>(MEMBERSHIPS_KEY, ['pollinator-networks']));
}

export function toggleCommunityMembership(communityId: string): Set<string> {
  const joined = loadJoinedCommunities();
  let joining = false;
  if (joined.has(communityId)) {
    joined.delete(communityId);
  } else {
    joined.add(communityId);
    joining = true;
  }
  localStorage.setItem(MEMBERSHIPS_KEY, JSON.stringify(Array.from(joined)));

  if (isSupabaseConfigured && supabase) {
    const sessionId = getSessionId();
    resolveCommunityUuid(communityId).then((cid) => {
      if (!cid || !supabase) return;
      if (joining) {
        supabase
          .from('community_members')
          .insert({ community_id: cid, session_id: sessionId })
          .then(() => {});
      } else {
        supabase
          .from('community_members')
          .delete()
          .eq('community_id', cid)
          .eq('session_id', sessionId)
          .then(() => {});
      }
    });
  }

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
