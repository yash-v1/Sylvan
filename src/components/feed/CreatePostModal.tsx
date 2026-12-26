import { useState, type FormEvent } from 'react';
import { Feather, X } from 'lucide-react';
import { getAllSpecies } from '../../lib/data';
import type { PostType } from '../../types/botanica';

interface CreatePostModalProps {
  onCreate: (data: {
    species_id: string;
    community_id: string | null;
    post_type: PostType;
    caption: string;
    scientific_fact: string | null;
  }) => void;
}

export function CreatePostModal({ onCreate }: CreatePostModalProps) {
  const [open, setOpen] = useState(false);
  const speciesList = getAllSpecies();

  const [speciesId, setSpeciesId] = useState(speciesList[0]?.id ?? '');
  const [postType, setPostType] = useState<PostType>('anthropomorphic');
  const [caption, setCaption] = useState('');
  const [scientificFact, setScientificFact] = useState('');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!speciesId || !caption.trim()) return;
    onCreate({
      species_id: speciesId,
      community_id: null,
      post_type: postType,
      caption: caption.trim(),
      scientific_fact: scientificFact.trim() || null,
    });
    setCaption('');
    setScientificFact('');
    setOpen(false);
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="w-full py-3 px-4 rounded-xl bg-[var(--bg-surface)] border border-dashed border-[var(--border-strong)] flex items-center justify-between text-left hover:border-[var(--accent-primary)] transition-colors group"
      >
        <span className="text-xs text-[var(--ink-secondary)] group-hover:text-[var(--ink-primary)]">
          Log a new field note or species story…
        </span>
        <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full btn-primary text-xs">
          <Feather className="w-3 h-3" />
          Compose
        </span>
      </button>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-[var(--bg-surface)] rounded-2xl border border-[var(--accent-primary)] p-5 space-y-4"
    >
      <div className="flex items-center justify-between">
        <h2 className="font-editorial text-lg font-medium text-[var(--ink-primary)]">
          New Field Dispatch
        </h2>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="p-1 rounded-lg text-[var(--ink-muted)] hover:bg-[var(--bg-subtle)]"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="font-mono-tech text-[10px] uppercase tracking-wider text-[var(--ink-muted)] block mb-1">
            Organism
          </label>
          <select
            value={speciesId}
            onChange={(e) => setSpeciesId(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs text-[var(--ink-primary)]"
          >
            {speciesList.map((s) => (
              <option key={s.id} value={s.id}>
                {s.common_name} ({s.scientific_name})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="font-mono-tech text-[10px] uppercase tracking-wider text-[var(--ink-muted)] block mb-1">
            Format
          </label>
          <select
            value={postType}
            onChange={(e) => setPostType(e.target.value as PostType)}
            className="w-full px-3 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs text-[var(--ink-primary)]"
          >
            <option value="anthropomorphic">Story Voice (Anthropomorphic)</option>
            <option value="educational">Field Note (Scientific)</option>
          </select>
        </div>
      </div>

      <div>
        <textarea
          rows={2}
          required
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="Write a story caption or ecological observation…"
          className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-sm text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
        />
      </div>

      <div>
        <input
          type="text"
          value={scientificFact}
          onChange={(e) => setScientificFact(e.target.value)}
          placeholder="Optional: Add grounded scientific context…"
          className="w-full px-3.5 py-2 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
        />
      </div>

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="px-4 py-1.5 rounded-full text-xs btn-secondary"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-5 py-1.5 rounded-full btn-primary text-xs"
        >
          Publish
        </button>
      </div>
    </form>
  );
}
